import type { MetadataRoute } from 'next';
import { cases } from '@/content/cases';
import { SITE_URL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    '',
    '/work',
    '/services',
    '/tools',
    ...cases.map((c) => `/work/${c.slug}`),
    '/about',
    '/resume',
    '/contact',
    '/privacy',
  ].map((p) => ({ url: `${SITE_URL}${p}` }));
}
