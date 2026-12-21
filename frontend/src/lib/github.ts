import 'server-only';
import { cacheLife } from 'next/cache';

export type RepoStats = {
  stars: number;
  forks: number;
  /** GitHub's main language, if it detected one. */
  language: string | null;
  /** ISO time of the last push. */
  pushedAt: string;
  /** GitHub counts open pull requests as issues too. */
  openIssues: number;
  archived: boolean;
};

/**
 * Live stats for an `owner/name` repo, cached on the server for a few hours.
 *
 * GITHUB_TOKEN (optional, server-only) raises GitHub's limit from 60 to 5,000 requests an hour.
 * Any failure (404, rate limit, network) returns null so the stats are simply hidden, and is
 * cached for minutes rather than hours so it recovers quickly. It never throws.
 */
export async function getRepoStats(repo: string): Promise<RepoStats | null> {
  'use cache';
  const token = process.env.GITHUB_TOKEN;
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}`, {
      headers: {
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'website-repo-stats',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      // Keep builds and page renders from hanging on a slow API.
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      console.warn(`[github] ${repo}: HTTP ${res.status}; hiding stats`);
      cacheLife('minutes');
      return null;
    }
    const r = await res.json();
    cacheLife('hours');
    return {
      stars: r.stargazers_count,
      forks: r.forks_count,
      language: r.language ?? null,
      pushedAt: r.pushed_at,
      openIssues: r.open_issues_count,
      archived: Boolean(r.archived),
    };
  } catch (err) {
    console.warn(`[github] ${repo}: ${(err as Error).message}; hiding stats`);
    cacheLife('minutes');
    return null;
  }
}

// ── Dashboards ────────────────────────────────────────────────────────────────

type GhResult = { status: number; data: unknown };

/** One GitHub API call. Never throws: network errors come back as status 0. */
async function gh(path: string): Promise<GhResult> {
  const token = process.env.GITHUB_TOKEN;
  try {
    const res = await fetch(`https://api.github.com${path}`, {
      headers: {
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'User-Agent': 'website-repo-stats',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      signal: AbortSignal.timeout(5000),
    });
    return { status: res.status, data: res.ok ? await res.json() : null };
  } catch (err) {
    console.warn(`[github] ${path}: ${(err as Error).message}`);
    return { status: 0, data: null };
  }
}

export type LanguageShare = { name: string; percent: number };
export type GhItem = { title: string; url: string; repo: string; number: number };

/** Bytes per language → the top few as percentages (the rest folded into "Other"). */
function toShares(bytes: Record<string, number>, top = 5): LanguageShare[] {
  const total = Object.values(bytes).reduce((a, b) => a + b, 0);
  if (!total) return [];
  const sorted = Object.entries(bytes).sort((a, b) => b[1] - a[1]);
  const shares = sorted.slice(0, top).map(([name, n]) => ({ name, percent: (n / total) * 100 }));
  const rest = sorted.slice(top).reduce((a, [, n]) => a + n, 0);
  return rest ? [...shares, { name: 'Other', percent: (rest / total) * 100 }] : shares;
}

type SearchItem = { title: string; html_url: string; repository_url: string; number: number; pull_request?: unknown };
const toItem = (i: SearchItem): GhItem => ({
  title: i.title,
  url: i.html_url,
  repo: i.repository_url.split('/').slice(-2).join('/'),
  number: i.number,
});

/** Open issues and pull requests matching a search (one call, split by kind). */
async function openWork(query: string) {
  const r = await gh(`/search/issues?q=${encodeURIComponent(`${query} is:open`)}&sort=updated&per_page=30`);
  if (r.status !== 200) return null;
  const items = (r.data as { items: SearchItem[] }).items;
  return { pulls: items.filter((i) => i.pull_request).map(toItem), issues: items.filter((i) => !i.pull_request).map(toItem) };
}

export type OrgDashboard = {
  stars: number;
  repos: number;
  languages: LanguageShare[];
  pulls: GhItem[];
  issues: GhItem[];
  goodFirst: GhItem[];
};

/**
 * Club-wide GitHub numbers for an organisation: stars and languages across its own public repos
 * (forks and archived repos left out), open pull requests and issues, and "good first issue"s.
 * Cached for hours (minutes if GitHub didn't answer); null when the repo list can't be read.
 */
export async function getOrgDashboard(org: string): Promise<OrgDashboard | null> {
  'use cache';
  const list = await gh(`/orgs/${org}/repos?per_page=100&type=public`);
  if (list.status !== 200) {
    cacheLife('minutes');
    return null;
  }
  type Repo = { name: string; fork: boolean; archived: boolean; stargazers_count: number };
  const own = (list.data as Repo[]).filter((r) => !r.fork && !r.archived);

  const [langResults, work, goodFirst] = await Promise.all([
    Promise.all(own.map((r) => gh(`/repos/${org}/${r.name}/languages`))),
    openWork(`org:${org}`),
    gh(`/search/issues?q=${encodeURIComponent(`org:${org} is:open is:issue label:"good first issue"`)}&per_page=10`),
  ]);
  const bytes: Record<string, number> = {};
  for (const r of langResults) {
    for (const [lang, n] of Object.entries((r.data as Record<string, number> | null) ?? {})) bytes[lang] = (bytes[lang] ?? 0) + n;
  }

  const complete = langResults.every((r) => r.status === 200) && work && goodFirst.status === 200;
  if (complete) cacheLife('hours');
  else cacheLife('minutes');
  return {
    stars: own.reduce((n, r) => n + r.stargazers_count, 0),
    repos: own.length,
    languages: toShares(bytes),
    pulls: work?.pulls ?? [],
    issues: work?.issues ?? [],
    goodFirst: goodFirst.status === 200 ? (goodFirst.data as { items: SearchItem[] }).items.map(toItem) : [],
  };
}

export type RepoDashboard = {
  /** The UTC date the numbers were read, which is where the commit grid ends. */
  asOf: string;
  /** Commits per day (YYYY-MM-DD, UTC) over the last year, from the default branch. */
  commitDays: Record<string, number>;
  commits: number;
  languages: LanguageShare[];
  contributors: { login: string; commits: number }[];
  pulls: GhItem[];
  issues: GhItem[];
  release: { tag: string; url: string; publishedAt: string } | null;
};

/**
 * The per-project dashboard for an `owner/name` repo. The commit grid is built from the commit
 * list (up to 300 commits in the last year) rather than GitHub's stats endpoint, which often
 * answers "still computing". Cached for hours (minutes if something failed); null if the repo
 * can't be read at all.
 */
export async function getRepoDashboard(repo: string): Promise<RepoDashboard | null> {
  'use cache';
  const since = new Date(Date.now() - 365 * 86_400_000).toISOString();

  const [first, languages, contributors, work, release] = await Promise.all([
    gh(`/repos/${repo}/commits?since=${since}&per_page=100`),
    gh(`/repos/${repo}/languages`),
    gh(`/repos/${repo}/contributors?per_page=10`),
    openWork(`repo:${repo}`),
    gh(`/repos/${repo}/releases/latest`),
  ]);
  if (first.status !== 200 && languages.status !== 200) {
    cacheLife('minutes');
    return null;
  }

  type Commit = { commit: { author: { date: string } | null; committer: { date: string } | null } };
  const commits: Commit[] = first.status === 200 ? [...(first.data as Commit[])] : [];
  // Two more pages at most, only if the first was full.
  for (let page = 2; page <= 3 && commits.length === (page - 1) * 100; page++) {
    const next = await gh(`/repos/${repo}/commits?since=${since}&per_page=100&page=${page}`);
    if (next.status !== 200) break;
    commits.push(...(next.data as Commit[]));
  }
  const commitDays: Record<string, number> = {};
  for (const c of commits) {
    const date = (c.commit.author ?? c.commit.committer)?.date.slice(0, 10);
    if (date) commitDays[date] = (commitDays[date] ?? 0) + 1;
  }

  const rel = release.status === 200 ? (release.data as { tag_name: string; html_url: string; published_at: string }) : null;
  // A missing release is a 404, which is a fine answer, not a failure.
  const complete = first.status === 200 && languages.status === 200 && contributors.status === 200 && work && [200, 404].includes(release.status);
  if (complete) cacheLife('hours');
  else cacheLife('minutes');

  return {
    asOf: new Date().toISOString().slice(0, 10),
    commitDays,
    commits: commits.length,
    languages: toShares((languages.data as Record<string, number> | null) ?? {}),
    contributors:
      contributors.status === 200
        ? (contributors.data as { login: string; contributions: number; type: string }[])
            .filter((c) => c.type === 'User')
            .map((c) => ({ login: c.login, commits: c.contributions }))
        : [],
    pulls: work?.pulls ?? [],
    issues: work?.issues ?? [],
    release: rel ? { tag: rel.tag_name, url: rel.html_url, publishedAt: rel.published_at } : null,
  };
}
