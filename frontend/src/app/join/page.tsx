import type { Metadata } from 'next';
import PagePlaceholder from '@/components/PagePlaceholder';

export const metadata: Metadata = { title: 'Join us' };

export default function Page() {
  return <PagePlaceholder title="Join us" path="join" todo={['Membership sign-up link', 'Discord invite', 'Sponsorship enquiries']} />;
}
