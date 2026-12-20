import Image from 'next/image';
import Link from 'next/link';
import { formatProjectDate } from '@/lib/content/projects';
import type { ProjectSummary } from '@/lib/content/schema';

/** Active projects as compact rows, like a list of running processes, so they read apart from the grid. */
export default function CurrentProjects({ projects }: { projects: ProjectSummary[] }) {
  if (!projects.length) return null;

  return (
    <ul className="border-t border-chalk/25">
      {projects.map((p) => (
        <li key={p.slug} className="border-b border-chalk/25">
          <Link
            href={`/projects/${p.slug}`}
            className="group grid grid-cols-[5rem_1fr] items-center gap-x-4 gap-y-2 py-4 md:grid-cols-12 md:gap-x-6"
          >
            <div className="relative aspect-square w-20 overflow-hidden bg-night-raised md:col-span-1 md:w-full">
              <Image
                src={p.cover.src}
                alt=""
                fill
                sizes="96px"
                placeholder="blur"
                blurDataURL={p.cover.blur}
                style={{ objectPosition: p.cover.focus }}
                className={p.cover.fit === 'contain' ? 'object-contain p-1' : 'object-cover'}
              />
            </div>
            <div className="md:col-span-5">
              <p className="micro flex items-center gap-2 text-acid">
                <span aria-hidden className="inline-block size-1.5 bg-acid motion-safe:animate-pulse" />
                Active{p.draft && <span className="bg-signal px-1 text-void">Draft</span>}
              </p>
              <h3 className="wide mt-1 text-xl font-bold tracking-tight group-hover:bg-acid group-hover:text-void md:w-fit">
                {p.title}
              </h3>
            </div>
            <p className="col-span-2 text-chalk/80 md:col-span-4">{p.blurb}</p>
            <p className="micro col-span-2 text-graphite md:col-span-2 md:text-right">
              Since {formatProjectDate(p.date)}
              {p.stack.length > 0 && <span className="block text-chalk/70">{p.stack.slice(0, 3).join(' / ')}</span>}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
