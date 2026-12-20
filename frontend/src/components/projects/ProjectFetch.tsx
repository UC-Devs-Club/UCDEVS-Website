import Link from 'next/link';
import { formatProjectDate } from '@/lib/content/projects';
import { KIND_LABELS, STATUS_LABELS } from '@/lib/content/labels';
import type { ProjectSummary } from '@/lib/content/schema';
import type { EventLookup } from '@/lib/events-server';
import type { RepoStats } from '@/lib/github';

/** The club logo as the "distro" art. UC in acid, DEVS in chalk. */
const LOGO_UC = [' _   _  ___', '| | | |/ __|', '| |_| | (__', ' \\___/ \\___|'];
const LOGO_DEVS = [' ___  ___ _   _ ___', '|   \\| __\\ \\ / / __|', '| |) | _| \\ V /\\__ \\', '|___/|___| \\_/ |___/'];

/** Site palette, as the colour strip at the bottom of a fetch. */
const SWATCHES = ['bg-void', 'bg-night-raised', 'bg-rule', 'bg-graphite', 'bg-chalk', 'bg-phos-dim', 'bg-phos', 'bg-acid', 'bg-signal', 'bg-logo'];

const STATUS_DOT = { active: 'bg-acid', complete: 'bg-phos-dim', archived: 'bg-graphite' } as const;

type Row = { key: string; value: React.ReactNode };
type Group = { name: string; rows: Row[] };

const link = 'text-chalk underline decoration-phos-dim underline-offset-4 hover:bg-acid hover:text-void';

/**
 * A project's details as a riced fastfetch readout: logo on the left, grouped key/value tree on the right.
 * A container query puts them side by side once the panel is wide enough, and stacks them otherwise.
 * Box-drawing glyphs and the logo are aria-hidden; screen readers get plain headings and a definition list.
 */
export default function ProjectFetch({
  project,
  stats,
  event,
}: {
  project: ProjectSummary;
  stats?: RepoStats | null;
  /** The club event this project came from, looked up by `eventId`. */
  event?: EventLookup | null;
}) {
  const groups: Group[] = [
    {
      name: 'project',
      rows: [
        { key: 'kind', value: KIND_LABELS[project.kind] },
        {
          key: 'status',
          value: (
            <span className="inline-flex items-center gap-2">
              <span aria-hidden className={`inline-block size-2 ${STATUS_DOT[project.status]}`} />
              {STATUS_LABELS[project.status].toLowerCase()}
            </span>
          ),
        },
        { key: 'date', value: formatProjectDate(project.date) },
        ...(project.partners.length
          ? [
              {
                key: 'with',
                value: (
                  <span>
                    {project.partners.map((p, i) => (
                      <span key={p.slug}>
                        {i > 0 && ', '}
                        <Link href={`/projects?with=${p.slug}`} className={link}>
                          {p.name}
                        </Link>
                      </span>
                    ))}
                  </span>
                ),
              },
            ]
          : []),
        // A linked club event wins over the plain text, which stays as the fallback.
        ...(event
          ? [
              {
                key: 'event',
                value: (
                  <span>
                    {event.event.link && event.event.link !== '#' ? (
                      <a href={event.event.link} target="_blank" rel="noreferrer" className={link}>
                        {event.event.title}
                      </a>
                    ) : (
                      event.event.title
                    )}
                    <span className="text-graphite">
                      {' '}
                      {formatProjectDate(event.event.date)}
                      {!event.past && ' (upcoming)'}
                    </span>
                  </span>
                ),
              },
            ]
          : project.event
            ? [{ key: 'event', value: project.event }]
            : []),
      ],
    },
    {
      name: 'build',
      rows: [
        ...(project.stack.length ? [{ key: 'stack', value: project.stack.join(', ') }] : []),
        ...(project.repo
          ? [
              {
                key: 'repo',
                value: (
                  <a href={`https://github.com/${project.repo}`} target="_blank" rel="noreferrer" className={`break-all ${link}`}>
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
                key: 'stars',
                value: (
                  <span>
                    <span className="text-acid">★</span> {stats.stars}
                    <span className="text-graphite"> / </span>
                    {stats.forks} {stats.forks === 1 ? 'fork' : 'forks'}
                  </span>
                ),
              },
              ...(stats.language ? [{ key: 'lang', value: stats.language }] : []),
              {
                key: 'pushed',
                value: (
                  <time dateTime={stats.pushedAt}>
                    {new Date(stats.pushedAt).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Australia/Canberra' })}
                    {stats.archived && <span className="text-graphite"> (archived)</span>}
                  </time>
                ),
              },
              { key: 'open', value: `${stats.openIssues} ${stats.openIssues === 1 ? 'issue or PR' : 'issues and PRs'}` },
            ]
          : []),
        ...project.links.map((l) => ({
          key: l.label.toLowerCase(),
          value: (
            <a href={l.href} target="_blank" rel="noreferrer" className={`break-all ${link}`}>
              {l.href.replace(/^https?:\/\/(www\.)?/, '')}
            </a>
          ),
        })),
      ],
    },
    {
      name: project.people.length ? `crew (${project.people.length})` : 'crew',
      rows: project.people.map((p) => ({
        key: p.name,
        value: p.github ? (
          <a href={`https://github.com/${p.github}`} target="_blank" rel="noreferrer" className={link}>
            @{p.github}
          </a>
        ) : p.role ? (
          <span className="text-graphite">{p.role.toLowerCase()}</span>
        ) : (
          ''
        ),
      })),
    },
  ].filter((g) => g.rows.length);

  const title = `${project.slug}@ucdevs`;

  return (
    <figure className="@container border border-void-line bg-void font-mono text-xs leading-relaxed">
      <div className="flex flex-col gap-6 p-5 @md:flex-row @md:gap-6">
        <pre aria-hidden className="shrink-0 leading-tight font-bold">
          <span className="text-acid">{LOGO_UC.join('\n')}</span>
          {'\n'}
          <span className="text-chalk">{LOGO_DEVS.join('\n')}</span>
        </pre>

        <div className="min-w-0 flex-1 text-phos">
          <figcaption>
            <span className="font-bold text-acid">{project.slug}</span>
            <span className="text-chalk">@</span>
            <span className="font-bold text-acid">ucdevs</span>
          </figcaption>
          <p aria-hidden className="overflow-hidden whitespace-nowrap text-phos-dim">
            {'─'.repeat(title.length)}
          </p>

          <div className="mt-2">
            {groups.map((g, gi) => (
              <section key={g.name}>
                <h3 className="text-chalk">
                  <span aria-hidden className="text-phos-dim">
                    {gi === 0 ? '╭─ ' : '├─ '}
                  </span>
                  {g.name}
                </h3>
                <dl>
                  {g.rows.map((r) => (
                    <div key={r.key} className="grid grid-cols-[2ch_9ch_1fr] gap-x-1">
                      {/* Continuous tree line, however many lines the value wraps to. */}
                      <span aria-hidden className="relative before:absolute before:inset-y-0 before:left-[0.5ch] before:w-px before:bg-phos-dim" />
                      <dt className="truncate text-acid" title={r.key}>
                        {r.key}
                      </dt>
                      <dd className="min-w-0 break-words">{r.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
            <p aria-hidden className="text-phos-dim">
              ╰─
            </p>
          </div>

          <div aria-hidden className="mt-4 flex">
            {SWATCHES.map((c) => (
              <span key={c} className={`h-3 flex-1 ${c} max-w-6`} />
            ))}
          </div>
        </div>
      </div>
    </figure>
  );
}
