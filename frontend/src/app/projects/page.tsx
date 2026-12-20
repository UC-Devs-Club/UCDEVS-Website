import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import SectionHeading from '@/components/SectionHeading';
import CurrentProjects from '@/components/projects/CurrentProjects';
import FeaturedProjects from '@/components/projects/FeaturedProjects';
import ProjectBrowser from '@/components/projects/ProjectBrowser';
import { getCurrentProjects, getFeaturedProjects, getProjects, toSummary } from '@/lib/content/projects';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Projects',
  description: 'Things UC DEVS members have built: club projects, hackathon entries and hack night experiments.',
};

export default function ProjectsPage() {
  const all = getProjects().map(toSummary);
  const featured = getFeaturedProjects();
  const current = getCurrentProjects();
  const github = site.socials.find((s) => s.label === 'GitHub');

  return (
    <div className="mx-auto max-w-7xl px-5 pt-14 pb-20 md:px-10 md:pt-20">
      <PageHeader
        title="Projects"
        path="projects"
        intro="Things our members have built: club projects, hackathon entries and hack night experiments, with or without a repo."
      />

      {all.length === 0 ? (
        <p className="text-lg text-graphite">No projects published yet. Check back soon.</p>
      ) : (
        <>
          {/* Featured and In progress only appear when they have something to show. */}
          {featured.length > 0 && (
            <section aria-labelledby="featured-heading" className="mb-24">
              <SectionHeading path="projects/featured" title="Featured" id="featured-heading" />
              <FeaturedProjects projects={featured} />
            </section>
          )}

          {current.length > 0 && (
            <section aria-labelledby="current-heading" className="mb-24">
              <SectionHeading path="projects/current" title="In progress" id="current-heading" />
              <CurrentProjects projects={current} />
            </section>
          )}

          <section aria-labelledby="all-heading">
            <SectionHeading path="projects/all" title="All projects" id="all-heading" />
            <ProjectBrowser projects={all} />
          </section>
        </>
      )}

      {github && (
        <p className="micro mt-16 text-graphite">
          More code on{' '}
          <Link href={github.href} target="_blank" rel="noreferrer" className="text-chalk underline decoration-1 underline-offset-4 hover:bg-acid hover:text-void">
            GitHub
          </Link>
        </p>
      )}
    </div>
  );
}
