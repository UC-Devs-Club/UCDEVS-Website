import type { Partner } from './schema';
// Written by scripts/build-content.mts; already sorted by shared projects, then name.
import data from '@/generated/partners.json';

const partners = data as unknown as Partner[];

export function getPartners(): Partner[] {
  return partners;
}

export function getPartner(slug: string): Partner | undefined {
  return partners.find((p) => p.slug === slug);
}

/** Name and slug only: what cards and the filter bar need. */
export type PartnerRef = Pick<Partner, 'slug' | 'name' | 'url'>;

export function partnerRefs(slugs: string[]): PartnerRef[] {
  return slugs.flatMap((s) => {
    const p = getPartner(s);
    return p ? [{ slug: p.slug, name: p.name, url: p.url }] : [];
  });
}
