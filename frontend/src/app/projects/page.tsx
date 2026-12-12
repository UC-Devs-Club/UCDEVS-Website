import type { Metadata } from 'next';
import PagePlaceholder from '@/components/PagePlaceholder';

export const metadata: Metadata = { title: 'Projects' };

export default function Page() {
  return <PagePlaceholder title="Projects" path="projects" todo={['Showcase of club-run repos', 'Project cards pulled from the GitHub API', 'How to contribute guide']} />;
}
