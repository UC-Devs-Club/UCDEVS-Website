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
