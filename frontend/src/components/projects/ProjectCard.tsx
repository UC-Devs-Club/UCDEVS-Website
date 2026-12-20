import Image from 'next/image';
import Link from 'next/link';
import { KIND_LABELS, STATUS_LABELS } from '@/lib/content/labels';
import type { ImageAsset, ProjectSummary } from '@/lib/content/schema';

/**
 * Card size in the "All projects" grid follows the cover's shape (see docs/content.md):
 * standard 4 columns, wide 8 columns, tall 4 columns × 2 rows.
 * On mobile every card is full width and the image keeps a shape-matched ratio.
 */
const LAYOUT = {
  standard: { span: 'md:col-span-4', aspect: 'aspect-[4/3]', sizes: '(min-width: 768px) 33vw, 100vw' },
  wide: { span: 'md:col-span-8', aspect: 'aspect-[16/9]', sizes: '(min-width: 768px) 66vw, 100vw' },
  tall: { span: 'md:col-span-4 md:row-span-2', aspect: 'aspect-[4/5]', sizes: '(min-width: 768px) 33vw, 100vw' },
} as const;

/** The cover, filling its box and cropped around the stored focal point. */
export function Cover({ image, sizes, priority = false }: { image: ImageAsset; sizes: string; priority?: boolean }) {
  return (
    <Image
      src={image.src}
      alt={image.alt}
      fill
      sizes={sizes}
      priority={priority}
      placeholder="blur"
      blurDataURL={image.blur}
      style={{ objectPosition: image.focus }}
      className={`${image.fit === 'contain' ? 'object-contain p-4' : 'object-cover'} transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:transition-none`}
    />
  );
}

/** Kind, year, status and a repo mark, as one micro line. */
export function ProjectMeta({ project, className = '' }: { project: ProjectSummary; className?: string }) {
  return (
    <p className={`micro flex flex-wrap gap-x-3 text-graphite ${className}`}>
      <span>{KIND_LABELS[project.kind]}</span>
      <span>{project.date.slice(0, 4)}</span>
      <span>{STATUS_LABELS[project.status]}</span>
      {project.repo && <span className="text-chalk">repo</span>}
      {project.partners.length > 0 && (
        <span className="text-chalk">with {project.partners.map((p) => p.name).join(' + ')}</span>
      )}
    </p>
  );
}

export function DraftTag() {
  return <span className="micro absolute top-3 left-3 z-10 bg-signal px-1.5 py-0.5 text-void">Draft</span>;
}

export default function ProjectCard({ project }: { project: ProjectSummary }) {
  const { cover } = project;
  const layout = LAYOUT[cover.shape];

  return (
    <li className={`group ${layout.span}`}>
      <Link
        href={`/projects/${project.slug}`}
        className="flex h-full flex-col border-t border-chalk/25 pt-4 focus-visible:outline-offset-4"
      >
        <div className={`relative w-full overflow-hidden bg-night-raised ${layout.aspect} md:aspect-auto md:min-h-0 md:flex-1`}>
          <Cover image={cover} sizes={layout.sizes} />
          {project.draft && <DraftTag />}
        </div>
        <div className="pt-4">
          <ProjectMeta project={project} />
          <h3 className="wide mt-3 text-2xl font-bold tracking-tight group-hover:bg-acid group-hover:text-void md:w-fit">
            {project.title}
          </h3>
          <p className="mt-2 max-w-xl leading-relaxed text-chalk/80">{project.blurb}</p>
        </div>
      </Link>
    </li>
  );
}

/** The shape-aware grid. Fixed row height keeps the Swiss grid; cards span by cover shape. */
export function ProjectGrid({ projects }: { projects: ProjectSummary[] }) {
  return (
    <ul className="grid gap-x-6 gap-y-12 md:grid-flow-dense md:auto-rows-[26rem] md:grid-cols-12">
      {projects.map((p) => (
        <ProjectCard key={p.slug} project={p} />
      ))}
    </ul>
  );
}
