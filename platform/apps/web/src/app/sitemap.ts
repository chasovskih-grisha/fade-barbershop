// Sitemap (T-030, T-031, T-4701): Next metadata-конвенція — GET /sitemap.xml віддає XML.
// Статичні сторінки + динамічні локації/послуги/барбери + опубліковані статті.
// Запити до API живуть у sitemap-entries.ts (fail-open для SEO).

import type { MetadataRoute } from 'next';
import {
  staticEntries,
  getLocationEntries,
  getServiceEntries,
  getBarberEntries,
  getArticleEntries,
} from './sitemap-entries';

export const revalidate = 300;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  ? process.env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, '')
  : 'https://fade.com.ua';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl;

  // Prepend base URL to static entries that have relative paths
  const prefixedStaticEntries: MetadataRoute.Sitemap = staticEntries.map(
    (entry) => ({
      ...entry,
      url: base + entry.url,
    })
  );

  const [locationEntries, serviceEntries, barberEntries, articleEntries] = await Promise.all([
    getLocationEntries(base),
    getServiceEntries(base),
    getBarberEntries(base),
    getArticleEntries(base),
  ]);

  return [
    ...prefixedStaticEntries,
    ...locationEntries,
    ...serviceEntries,
    ...barberEntries,
    ...articleEntries,
  ];
}