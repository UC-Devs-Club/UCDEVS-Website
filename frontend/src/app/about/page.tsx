import type { Metadata } from 'next';
import type { Metadata } from 'next';
import CodeTag from '@/components/CodeTag';
import OrgSidebar from '@/components/About/OrgSidebar';
import ReadmeCard from '@/components/About/ReadmeCard';
import { getProfileReadme } from '@/lib/github';
import { site } from '@/lib/site';

import PagePlaceholder from '@/components/PagePlaceholder';

export const metadata: Metadata = { title: 'About us' };

export default function Page() {
  return <PagePlaceholder title="About us" todo={['Who we are and our mission', 'Executive team grid', 'Constitution and FAQs']} />;
}
