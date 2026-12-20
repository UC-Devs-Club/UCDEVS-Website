import Link from 'next/link';
import FeaturedProjects from './projects/FeaturedProjects';
import { getFeaturedProjects } from '@/lib/content/projects';
import SectionHeading from './SectionHeading';

/** Home page: the newest featured project, full width. Hidden when nothing is featured. */
export default function FeaturedProjectBrief() {
  const [project] = getFeaturedProjects();
  if (!project) return null;

  return (
    <section aria-labelledby="home-project-heading" className="mx-auto max-w-7xl px-5 py-20 md:px-10">
      <SectionHeading path="projects/featured" title="Built by members" id="home-project-heading" />
      <FeaturedProjects projects={[project]} />
      <Link
        href="/projects"
        className="micro mt-10 inline-block border border-chalk px-3 py-2 text-chalk hover:bg-chalk hover:text-night"
      >
        See all projects
      </Link>
    </section>
  );
}
