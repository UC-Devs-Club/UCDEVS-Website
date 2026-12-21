import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { Barcode, Crosshair } from '@/components/Micro';
import ProjectGallery from '@/components/projects/ProjectGallery';
import ProjectFetch from '@/components/projects/ProjectFetch';
import { getProject, getProjects, toSummary } from '@/lib/content/projects';
import { getEvent } from '@/lib/events-server';
import { getRepoDashboard, getRepoStats } from '@/lib/github';

export function generateStaticParams() {
  const slugs = getProjects().map((p) => ({ slug: p.slug }));
  // Cache Components needs at least one param; the placeholder renders the 404.
  return slugs.length ? slugs : [{ slug: '__none__' }];
}

export async function generateMetadata({ params }: PageProps<'/projects/[slug]'>): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.blurb,
    openGraph: { images: [{ url: project.cover.src, width: project.cover.width, height: project.cover.height, alt: project.cover.alt }] },
  };
}

/**
 * The slug is URL data, so it's read inside Suspense: every project shares one prefetched
 * shell for instant navigation, and each project page is still fully prerendered at build.
 */
export default function ProjectPage({ params }: PageProps<'/projects/[slug]'>) {
  return (
    <Suspense fallback={<div className="mx-auto min-h-[80vh] max-w-7xl px-5 pt-14 md:px-10 md:pt-20" aria-busy="true" />}>
      <ProjectView params={params} />
    </Suspense>
  );
}

async function ProjectView({ params }: { params: PageProps<'/projects/[slug]'>['params'] }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  // All cached; each is null (and its rows or dashboard hide) if its source can't be reached.
  const [stats, event, dashboard] = await Promise.all([
    project.repo ? getRepoStats(project.repo) : null,
    project.eventId ? getEvent(project.eventId) : null,
    project.repo ? getRepoDashboard(project.repo) : null,
  ]);

  const all = getProjects();
  const i = all.findIndex((p) => p.slug === slug);
  const prev = all[i - 1];
  const next = all[i + 1];

  return (
    <article className="mx-auto max-w-7xl px-5 pt-14 pb-20 md:px-10 md:pt-20">
      <header className="mb-12 grid gap-y-6 md:grid-cols-12">
        <div className="micro flex min-w-0 flex-col gap-3 overflow-hidden text-graphite md:col-span-3">
          <Crosshair className="text-chalk" />
          <Link href="/projects" className="w-fit hover:bg-acid hover:text-void">
            ~/projects
          </Link>
          <span className="text-chalk">/{project.slug}</span>
          <Barcode value={project.slug} className="text-chalk" />
          {project.draft && <span className="w-fit bg-signal px-1.5 py-0.5 text-void">Draft: dev server only</span>}
        </div>
        <div className="md:col-span-9">
          <h1 className="display text-[clamp(2.75rem,7vw,6rem)]">{project.title}</h1>
          <p className="mt-8 max-w-2xl text-xl leading-snug md:text-2xl">{project.blurb}</p>
        </div>
      </header>

      <ProjectGallery images={project.images} title={project.title} />

      <div className="mt-16 grid gap-y-12 border-t-2 border-chalk pt-6 md:grid-cols-12 md:gap-x-6">
        <div className="md:col-span-12 lg:col-span-6">
          <ProjectFetch project={toSummary(project)} stats={stats} event={event} dashboard={dashboard} />
        </div>
        <div
          className="prose-devs md:col-span-12 lg:col-span-6"
          // Rendered from the project's Markdown at build time; raw HTML is disabled.
          dangerouslySetInnerHTML={{ __html: project.html }}
        />
      </div>

      <nav aria-label="More projects" className="mt-20 grid gap-y-4 border-t border-chalk/25 pt-6 md:grid-cols-12">
        <Link href="/projects" className="micro w-fit text-chalk hover:bg-acid hover:text-void md:col-span-4">
          ← All projects
        </Link>
        <div className="flex flex-col gap-2 md:col-span-8 md:flex-row md:justify-end md:gap-8">
          {prev && (
            <Link href={`/projects/${prev.slug}`} className="hover:bg-acid hover:text-void">
              <span className="micro mr-2 text-graphite">Previous</span>
              {prev.title}
            </Link>
          )}
          {next && (
            <Link href={`/projects/${next.slug}`} className="hover:bg-acid hover:text-void">
              <span className="micro mr-2 text-graphite">Next</span>
              {next.title}
            </Link>
          )}
        </div>
      </nav>
    </article>
  );
}
