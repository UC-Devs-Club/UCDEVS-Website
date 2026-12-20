import Link from 'next/link';
import type { ProjectSummary } from '@/lib/content/schema';
import { Cover, DraftTag, ProjectMeta } from './ProjectCard';

/**
 * Up to three hand-picked projects. The newest leads at 8 columns; the others stack beside it.
 * With only one, it takes the full width.
 */
export default function FeaturedProjects({ projects }: { projects: ProjectSummary[] }) {
  const [lead, ...rest] = projects;
  if (!lead) return null;

  return (
    <div className="grid gap-x-6 gap-y-12 md:grid-cols-12">
      <Link
        href={`/projects/${lead.slug}`}
        className={`group flex flex-col ${rest.length ? 'md:col-span-8' : 'md:col-span-12'}`}
      >
        <div className={`relative w-full overflow-hidden bg-night-raised ${rest.length ? 'aspect-[4/3] md:aspect-[16/11]' : 'aspect-[4/3] md:aspect-[21/9]'}`}>
          <Cover image={lead.cover} sizes={rest.length ? '(min-width: 768px) 66vw, 100vw' : '100vw'} priority />
          {lead.draft && <DraftTag />}
        </div>
        <div className="mt-5 grid gap-y-3 md:grid-cols-8 md:gap-x-6">
          <ProjectMeta project={lead} className="md:col-span-2 md:flex-col md:gap-y-1" />
          <div className="md:col-span-6">
            <h3 className="display text-4xl group-hover:bg-acid group-hover:text-void md:w-fit md:text-5xl">{lead.title}</h3>
            <p className="mt-3 max-w-2xl text-lg leading-snug text-chalk/85">{lead.blurb}</p>
          </div>
        </div>
      </Link>

      {rest.length > 0 && (
        <ul className="flex flex-col gap-y-10 md:col-span-4">
          {rest.map((p) => (
            <li key={p.slug}>
              <Link href={`/projects/${p.slug}`} className="group flex flex-col">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-night-raised">
                  <Cover image={p.cover} sizes="(min-width: 768px) 33vw, 100vw" />
                  {p.draft && <DraftTag />}
                </div>
                <ProjectMeta project={p} className="mt-4" />
                <h3 className="wide mt-2 text-xl font-bold tracking-tight group-hover:bg-acid group-hover:text-void md:w-fit">
                  {p.title}
                </h3>
                <p className="mt-1 leading-relaxed text-chalk/80">{p.blurb}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
