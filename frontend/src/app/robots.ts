import type { MetadataRoute } from 'next';
import { indexable, siteUrl } from '@/lib/site';

// /robots.txt, generated at build time. Production lets everything be crawled, including /api:
// the events list loads from /api/events in the browser, and crawlers need it to see events.
// Staging and laptops turn every crawler away (staging's proxy also sends X-Robots-Tag: noindex).
export default function robots(): MetadataRoute.Robots {
  if (!indexable) {
    return { rules: { userAgent: '*', disallow: '/' } };
  }
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
