import type { MetadataRoute } from 'next';
import { getProjects } from '@/lib/content/projects';
import { siteUrl } from '@/lib/site';

// /sitemap.xml, generated at build time: every page, and every published project with its
// cover image. New projects appear on the next deploy, like the project pages themselves.
// No lastModified: the dates we have are when things happened, not when pages changed.
const PAGES = ['/', '/about', '/events', '/projects', '/join'];

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = PAGES.map((path) => ({ url: `${siteUrl}${path}` }));
  const projects = getProjects()
    .filter((p) => !p.draft)
    .map((p) => ({
      url: `${siteUrl}/projects/${p.slug}`,
      images: [`${siteUrl}${p.cover.src}`],
    }));
  return [...pages, ...projects];
}
