import type { Metadata } from 'next';
import PagePlaceholder from '@/components/PagePlaceholder';

export const metadata: Metadata = { title: 'About us' };

export default function Page() {
  return <PagePlaceholder title="About us" todo={['Who we are and our mission', 'Executive team grid', 'Constitution and FAQs']} />;
}
