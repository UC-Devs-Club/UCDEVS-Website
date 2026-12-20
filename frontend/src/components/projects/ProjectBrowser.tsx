'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { KIND_LABELS, PROJECT_KINDS, PROJECT_STATUSES, STATUS_LABELS, type ProjectKind, type ProjectStatus } from '@/lib/content/labels';
import type { ProjectSummary } from '@/lib/content/schema';
import { ProjectGrid } from './ProjectCard';

/** `with` is a partner slug, e.g. ?with=uc-robo. */
type Filters = { q: string; kind: ProjectKind | ''; status: ProjectStatus | ''; stack: string; with: string };
const EMPTY: Filters = { q: '', kind: '', status: '', stack: '', with: '' };

/** Lowercased text a search matches against: title, blurb, kind, event, stack, people and partners. */
function haystack(p: ProjectSummary) {
  return [p.title, p.blurb, KIND_LABELS[p.kind], p.event ?? '', ...p.stack, ...p.people.map((x) => x.name), ...p.partners.map((x) => x.name)]
    .join(' ')
    .toLowerCase();
}

function parse(search: string): Filters {
  const sp = new URLSearchParams(search);
  const kind = sp.get('kind') ?? '';
  const status = sp.get('status') ?? '';
  return {
    q: sp.get('q') ?? '',
    kind: (PROJECT_KINDS as readonly string[]).includes(kind) ? (kind as ProjectKind) : '',
    status: (PROJECT_STATUSES as readonly string[]).includes(status) ? (status as ProjectStatus) : '',
    stack: sp.get('stack') ?? '',
    with: sp.get('with') ?? '',
  };
}

/**
 * Search box plus kind, status and stack filters over the full project list.
 * Filtering runs in the browser (the list is small and already on the page); the filters
 * are mirrored into the URL so a filtered view can be shared or bookmarked.
 * The page itself is prerendered with every project, so it works before JS loads.
 */
export default function ProjectBrowser({ projects }: { projects: ProjectSummary[] }) {
  // The URL is the source of truth. The prerender (and first hydration pass) sees no
  // filters; React then re-renders with the real query string.
  const search = useSyncExternalStore(subscribe, () => window.location.search, () => '');
  const f = useMemo(() => parse(search), [search]);

  // Only offer options some project actually has.
  const facets = useMemo(() => {
    const count = new Map<string, number>();
    for (const p of projects) for (const s of p.stack) count.set(s, (count.get(s) ?? 0) + 1);
    return {
      kinds: PROJECT_KINDS.filter((k) => projects.some((p) => p.kind === k)),
      statuses: PROJECT_STATUSES.filter((s) => projects.some((p) => p.status === s)),
      stacks: [...count].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([s]) => s),
      partners: [...new Map(projects.flatMap((p) => p.partners).map((x) => [x.slug, x.name])).entries()]
        .sort((a, b) => a[1].localeCompare(b[1])),
    };
  }, [projects]);

  const index = useMemo(() => projects.map((p) => ({ p, text: haystack(p) })), [projects]);

  const results = useMemo(() => {
    const words = f.q.toLowerCase().split(/\s+/).filter(Boolean);
    return index
      .filter(
        ({ p, text }) =>
          (!f.kind || p.kind === f.kind) &&
          (!f.status || p.status === f.status) &&
          (!f.stack || p.stack.includes(f.stack)) &&
          (!f.with || p.partners.some((x) => x.slug === f.with)) &&
          words.every((w) => text.includes(w)),
      )
      .map(({ p }) => p);
  }, [index, f]);

  const active = f.q || f.kind || f.status || f.stack || f.with;
  const set = (patch: Partial<Filters>) => setF({ ...f, ...patch });

  return (
    <div>
      <search className="mb-10 grid gap-y-5 border-y border-chalk/25 py-5 md:grid-cols-12 md:gap-x-6">
        <label className="flex items-center gap-3 border border-chalk/40 px-3 focus-within:border-acid md:col-span-5 md:self-start">
          <span className="micro text-acid" aria-hidden>
            grep
          </span>
          <span className="sr-only">Search projects</span>
          <input
            type="search"
            value={f.q}
            onChange={(e) => set({ q: e.target.value })}
            placeholder="Search by name, tech or person"
            autoComplete="off"
            spellCheck={false}
            className="w-full bg-transparent py-3 text-chalk placeholder:text-graphite focus:outline-none"
          />
        </label>

        <div className="flex flex-col gap-4 md:col-span-7">
          <FilterRow label="Kind">
            {facets.kinds.map((k) => (
              <Chip key={k} on={f.kind === k} onClick={() => set({ kind: f.kind === k ? '' : k })}>
                {KIND_LABELS[k]}
              </Chip>
            ))}
          </FilterRow>
          <FilterRow label="Status">
            {facets.statuses.map((s) => (
              <Chip key={s} on={f.status === s} onClick={() => set({ status: f.status === s ? '' : s })}>
                {STATUS_LABELS[s]}
              </Chip>
            ))}
          </FilterRow>
          {facets.partners.length > 0 && (
            <FilterRow label="With">
              {facets.partners.map(([slug, name]) => (
                <Chip key={slug} on={f.with === slug} onClick={() => set({ with: f.with === slug ? '' : slug })}>
                  {name}
                </Chip>
              ))}
            </FilterRow>
          )}
          {facets.stacks.length > 0 && (
            <FilterRow label="Stack">
              <select
                value={f.stack}
                onChange={(e) => set({ stack: e.target.value })}
                aria-label="Filter by technology"
                className="micro border border-chalk/40 bg-night px-2 py-1.5 text-chalk focus:border-acid"
              >
                <option value="">Any</option>
                {facets.stacks.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </FilterRow>
          )}
        </div>
      </search>

      <div className="mb-6 flex items-baseline justify-between gap-4">
        <p className="micro text-graphite" aria-live="polite">
          {active
            ? `${results.length} of ${projects.length} ${projects.length === 1 ? 'project' : 'projects'}`
            : `${projects.length} ${projects.length === 1 ? 'project' : 'projects'}`}
        </p>
        {active && (
          <button type="button" onClick={() => setF(EMPTY)} className="micro text-chalk underline underline-offset-4 hover:bg-acid hover:text-void">
            Clear filters
          </button>
        )}
      </div>

      {results.length ? (
        <ProjectGrid projects={results} />
      ) : (
        <div className="border border-dashed border-chalk/30 px-6 py-12">
          <p className="text-lg">No projects match those filters.</p>
          <button
            type="button"
            onClick={() => setF(EMPTY)}
            className="micro mt-4 border border-chalk px-3 py-2 hover:bg-chalk hover:text-night"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}

const URL_CHANGE = 'projects:filters';

function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange);
  window.addEventListener(URL_CHANGE, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(URL_CHANGE, onChange);
  };
}

/** Write filters to the query string (replacing, so typing doesn't flood history). */
function setF(next: Filters) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(next)) if (v) sp.set(k, v);
  const qs = sp.toString();
  window.history.replaceState(window.history.state, '', `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`);
  window.dispatchEvent(new Event(URL_CHANGE));
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-2">
      <span className="micro w-14 shrink-0 text-graphite" aria-hidden>
        {label}
      </span>
      {children}
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`micro border px-2 py-1.5 ${on ? 'border-acid bg-acid text-void' : 'border-chalk/40 text-chalk hover:border-chalk'}`}
    >
      {children}
    </button>
  );
}
