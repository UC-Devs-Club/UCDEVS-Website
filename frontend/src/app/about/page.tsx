import type { Metadata } from 'next';
import PageHeader from '@/components/PageHeader';
//import OrgSidebar from '@/components/About/OrgSidebar';
//import ReadmeCard from '@/components/About/ReadmeCard';
//import { getProfileReadme } from '@/lib/github';
import { site } from '@/lib/site';
 
export const metadata: Metadata = { title: 'About us' };
 
export default async function AboutPage() {
 
  return (
    <section className="mx-auto max-w-7xl px-6 py-20 md:px-12">
      <PageHeader title="About us" path="about" intro={site.description} />
 
 
      {/* TODO: exec team grid, constitution, FAQs */}
    </section>
  );
}
