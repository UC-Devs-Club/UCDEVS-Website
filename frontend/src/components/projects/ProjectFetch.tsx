import Link from 'next/link';
import { ActivityGrid, DashSection, ItemList, LanguageBars } from '@/components/fetch/Dash';
import Fetch, { FetchRows, fetchLink, type FetchRow } from '@/components/fetch/Fetch';
import { bestDayStreak, busiestDay, shortDate } from '@/lib/activity';
import { formatProjectDate } from '@/lib/content/projects';
import { KIND_LABELS, STATUS_LABELS } from '@/lib/content/labels';
import type { ProjectSummary } from '@/lib/content/schema';
import type { EventLookup } from '@/lib/events-server';
import type { RepoDashboard, RepoStats } from '@/lib/github';

const STATUS_TONE = { active: 'text-acid', complete: 'text-ansi-cyan', archived: 'text-graphite' } as const;

/**
 * A project's details as a riced fastfetch (see components/fetch/Fetch.tsx):
 * what it is, who built it (pink, like fetch's user line), then how it's built and live repo stats.
 */
export default function ProjectFetch({
  project,
  stats,
  event,
  dashboard,
}: {
  project: ProjectSummary;
  stats?: RepoStats | null;
  /** The club event this project came from, looked up by `eventId`. */
  event?: EventLookup | null;
  /** The repo's GitHub dashboard, shown under the readout. */
  dashboard?: RepoDashboard | null;
}) {
  const about: FetchRow[] = [
    { icon: 'box', key: 'Kind', tone: 'magenta', value: KIND_LABELS[project.kind] },
    {
      icon: 'pulse',
      key: 'Status',
      tone: 'green',
      value: <span className={STATUS_TONE[project.status]}>{STATUS_LABELS[project.status]}</span>,
    },
    { icon: 'calendar', key: 'Date', tone: 'blue', value: formatProjectDate(project.date) },
    ...(event
      ? [
          {
            icon: 'flag' as const,
            key: 'Event',
            tone: 'orange' as const,
            value: (
              <>
                {event.event.link && event.event.link !== '#' ? (
                  <a href={event.event.link} target="_blank" rel="noreferrer" className={fetchLink}>
                    {event.event.title}
                  </a>
                ) : (
                  event.event.title
                )}{' '}
                ({formatProjectDate(event.event.date)}
                {!event.past && <span className="text-acid">, upcoming</span>})
              </>
            ),
          },
        ]
      : project.event
        ? [{ icon: 'flag' as const, key: 'Event', tone: 'orange' as const, value: project.event }]
        : []),
    ...(project.partners.length
      ? [
          {
            icon: 'handshake' as const,
            key: 'With',
            tone: 'yellow' as const,
            value: project.partners.map((p, i) => (
              <span key={p.slug}>
                {i > 0 && ', '}
                <Link href={`/projects?with=${p.slug}`} className={fetchLink}>
                  {p.name}
                </Link>
              </span>
            )),
          },
        ]
      : []),
  ];

  // `Name : Role (handle)`, as written in the project file. Either part may be missing.
  const crew: FetchRow[] = project.people.map((p) => {
    const handle = p.github && (
      <a href={`https://github.com/${p.github}`} target="_blank" rel="noreferrer" className="text-ansi-pink hover:bg-acid hover:text-void">
        {p.github}
      </a>
    );
    return {
      icon: 'user',
      key: p.name,
      tone: 'pink',
      value:
        p.role && handle ? (
          <>
            {p.role} <span className="text-chalk/60">(</span>
            {handle}
            <span className="text-chalk/60">)</span>
          </>
        ) : (
          (p.role ?? handle ?? <span className="text-chalk/60">Crew</span>)
        ),
    };
  });

  const build: FetchRow[] = [
    ...(project.stack.length ? [{ icon: 'layers' as const, key: 'Stack', tone: 'green' as const, value: project.stack.join(', ') }] : []),
    ...(project.repo
      ? [
          {
            icon: 'branch' as const,
            key: 'Repo',
            tone: 'blue' as const,
            value: (
              <a href={`https://github.com/${project.repo}`} target="_blank" rel="noreferrer" className={`break-all ${fetchLink}`}>
                {project.repo}
              </a>
            ),
          },
        ]
      : []),
    // Live from GitHub when it answered; left out otherwise.
    ...(stats
      ? [
          {
            icon: 'star' as const,
            key: 'Stars',
            tone: 'yellow' as const,
            value: (
              <>
                <span className="text-ansi-yellow">{stats.stars}</span> ({stats.forks} {stats.forks === 1 ? 'fork' : 'forks'})
              </>
            ),
          },
          ...(stats.language ? [{ icon: 'code' as const, key: 'Language', tone: 'cyan' as const, value: stats.language }] : []),
          {
            icon: 'clock' as const,
            key: 'Pushed',
            tone: 'magenta' as const,
            value: (
              <time dateTime={stats.pushedAt}>
                {new Date(stats.pushedAt).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Australia/Canberra' })}
                {stats.archived && ' [Archived]'}
              </time>
            ),
          },
          {
            icon: 'issue' as const,
            key: 'Open',
            tone: 'orange' as const,
            value: (
              <>
                <span className={stats.openIssues ? 'text-signal' : 'text-acid'}>{stats.openIssues}</span>{' '}
                {stats.openIssues === 1 ? 'issue or PR' : 'issues and PRs'}
              </>
            ),
          },
        ]
      : []),
    ...project.links.map((l) => ({
      icon: 'link' as const,
      key: l.label,
      tone: 'cyan' as const,
      value: (
        <a href={l.href} target="_blank" rel="noreferrer" className={`break-all ${fetchLink}`}>
          {l.href.replace(/^https?:\/\/(www\.)?/, '')}
        </a>
      ),
    })),
  ];

  return (
    <Fetch label={`${project.title}: details`} motto={`${project.slug}@ucdevs`} blocks={[about, crew, build]}>
      {dashboard && project.repo && <RepoDash repo={project.repo} dash={dashboard} crew={project.people.map((p) => p.github?.toLowerCase())} />}
    </Fetch>
  );
}

/** Commit grid, languages, contributors (crew in pink), open work and milestones for one repo. */
function RepoDash({ repo, dash, crew }: { repo: string; dash: RepoDashboard; crew: (string | undefined)[] }) {
  const busiest = busiestDay(dash.commitDays);
  const streak = bestDayStreak(dash.commitDays);
  const milestones: FetchRow[] = [
    {
      icon: 'flag',
      key: 'Release',
      tone: 'green',
      value: dash.release ? (
        <>
          <a href={dash.release.url} target="_blank" rel="noreferrer" className={fetchLink}>
            {dash.release.tag}
          </a>{' '}
          ({shortDate(dash.release.publishedAt.slice(0, 10))})
        </>
      ) : (
        <span className="text-chalk/60">none yet</span>
      ),
    },
    ...(busiest
      ? [
          {
            icon: 'calendar' as const,
            key: 'Busiest day',
            tone: 'orange' as const,
            value: `${busiest.count} ${busiest.count === 1 ? 'commit' : 'commits'}, ${shortDate(busiest.date)}`,
          },
          { icon: 'pulse' as const, key: 'Best streak', tone: 'magenta' as const, value: `${streak} ${streak === 1 ? 'day' : 'days'} in a row` },
        ]
      : []),
  ];

  return (
    <div className="space-y-9">
      <ActivityGrid
        counts={dash.commitDays}
        asOf={dash.asOf}
        unit={['commit', 'commits']}
        heading={(n) => (
          <>
            <span className="font-bold">{repo.split('/')[1]}</span> <span className="text-graphite">-</span>{' '}
            <span className="text-acid">
              {n}
              {dash.commits >= 300 && '+'}
            </span>{' '}
            {n === 1 ? 'commit' : 'commits'} in the last year
          </>
        )}
      />
      <div className="grid grid-cols-1 gap-9 @3xl:grid-cols-2">
        <DashSection title="Top languages">
          <LanguageBars languages={dash.languages} />
        </DashSection>
        {dash.contributors.length > 0 && (
          <DashSection title="Contributors">
            <ul className="space-y-0.5">
              {dash.contributors.map((c) => (
                <li key={c.login} className="flex gap-2">
                  <a
                    href={`https://github.com/${c.login}`}
                    target="_blank"
                    rel="noreferrer"
                    // Crew members (listed in the project's people) in pink, like the readout's crew lines.
                    className={`hover:bg-acid hover:text-void ${crew.includes(c.login.toLowerCase()) ? 'text-ansi-pink' : 'text-chalk'}`}
                  >
                    {c.login}
                  </a>
                  <span className="text-chalk/60">
                    {c.commits} {c.commits === 1 ? 'commit' : 'commits'}
                  </span>
                </li>
              ))}
            </ul>
          </DashSection>
        )}
        <DashSection title="Pull requests">
          <FetchRows rows={[{ icon: 'branch', key: 'Open', tone: 'blue', value: dash.pulls.length }]} />
          <ItemList items={dash.pulls} />
        </DashSection>
        <DashSection title="Issues">
          <FetchRows rows={[{ icon: 'issue', key: 'Open', tone: 'orange', value: dash.issues.length }]} />
          <ItemList items={dash.issues} />
        </DashSection>
        <DashSection title="Achievements">
          <FetchRows rows={milestones} />
        </DashSection>
      </div>
    </div>
  );
}
