import { partnerRefs } from './partners';
import type { Project, ProjectSummary } from './schema';
// Written by scripts/build-content.mts before `dev`, `build` and `type-check`.
// Bundled into the app, so pages never read content/ at runtime.
import data from '@/generated/projects.json';

const projects = data as unknown as Project[];

/** All published projects (plus drafts on the dev server), newest first. */
export function getProjects(): Project[] {
  return projects;
}

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

/** Lists don't need the rendered description; leaving it out keeps the client bundle small. */
export function toSummary(project: Project): ProjectSummary {
  const { html, ...summary } = project;
  void html;
  return { ...summary, partners: partnerRefs(project.collaborators) };
}

/** Up to 3 projects marked `featured: true` (the build enforces the limit), newest first. */
export function getFeaturedProjects(): ProjectSummary[] {
  return projects.filter((p) => p.featured).map(toSummary);
}

/** Active projects that aren't already featured. */
export function getCurrentProjects(): ProjectSummary[] {
  return projects.filter((p) => p.status === 'active' && !p.featured).map(toSummary);
}

/** "2026-10" → "October 2026", "2026" → "2026". */
export function formatProjectDate(date: string): string {
  const [year, month, day] = date.split('-').map(Number);
  if (!month) return String(year);
  const d = new Date(Date.UTC(year, month - 1, day || 1));
  return d.toLocaleDateString('en-AU', { month: 'long', year: 'numeric', ...(day ? { day: 'numeric' } : {}), timeZone: 'UTC' });
}
