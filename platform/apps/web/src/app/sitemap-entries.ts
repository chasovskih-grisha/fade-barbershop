// Динамічні записи sitemap (T-030): локації, послуги, барбери, статті.
// Помилка API — порожній список (fail-open для SEO), не виняток.
// T-4701: централізовані Entry-генератори для нового IA.

import type { MetadataRoute } from 'next';

// prettier-ignore
interface PublishedArticle { slug: string; publishedAt: string | null; updatedAt: string | null; }
// prettier-ignore
interface Location { id: string; code: string; slug?: string; name?: string; }
// prettier-ignore
interface ActiveService { id: string; slug?: string; name?: string; category?: string; }
// prettier-ignore
interface BarberDto { slug: string; any?: boolean; name?: string; }

export const revalidate = 300;

const apiBase = process.env.WEB_API_URL ?? 'http://localhost:13000';

async function fetchJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${apiBase}${path}`, { next: { revalidate } });
    if (res.ok) return (await res.json()) as T;
  } catch {
    // fail-open
  }
  return null;
}

function entry(url: string, priority: number, changeFreq: 'weekly' | 'daily' | 'monthly' = 'weekly'): MetadataRoute.Sitemap[number] {
  return { url, changeFrequency: changeFreq, priority };
}

/** Static cornerstone entries (T-4701) */
export const staticEntries: MetadataRoute.Sitemap = [
  { url: '/', changeFrequency: 'daily', priority: 1.0 },
  { url: '/about', changeFrequency: 'monthly', priority: 0.8 },
  { url: '/services', changeFrequency: 'daily', priority: 1.0 },
  { url: '/services/men', changeFrequency: 'weekly', priority: 0.6 },
  { url: '/services/haircuts', changeFrequency: 'weekly', priority: 0.6 },
  { url: '/services/beard', changeFrequency: 'weekly', priority: 0.6 },
  { url: '/locations', changeFrequency: 'daily', priority: 0.8 },
  { url: '/barbers', changeFrequency: 'daily', priority: 0.8 },
  { url: '/blog', changeFrequency: 'daily', priority: 0.9 },
  { url: '/faq', changeFrequency: 'monthly', priority: 0.6 },
  { url: '/blog/:slug', changeFrequency: 'daily', priority: 0.5 }, // динамічний slug
];

/** Location entries */
export async function getLocationEntries(base: string): Promise<MetadataRoute.Sitemap> {
  const locations = await fetchJson<Location[]>('/locations');
  if (!locations) return [];
  return locations
    .filter((loc) => loc.code)
    .map((loc) => entry(`${base}/locations/${loc.code}`, 0.7, 'weekly'));
}

/** Service entries — тільки індивідуальні сторінки з API (T-030) */
export async function getServiceEntries(base: string): Promise<MetadataRoute.Sitemap> {
  const services = await fetchJson<ActiveService[]>('/public/services/active');
  if (!services) return [];
  
  // Individual service pages з API (оригінальне поведінга для тестів)
  const entries: MetadataRoute.Sitemap = [];
  for (const s of services) {
    if (s.id && s.id.trim()) {
      entries.push(entry(`${base}/services/${s.id}`, 0.7, 'weekly'));
    }
  }
  
  return entries;
}

/** Barber entries */
export async function getBarberEntries(base: string): Promise<MetadataRoute.Sitemap> {
  const locations = await fetchJson<Location[]>('/locations');
  if (!locations?.length) return [];

  const firstLocation = locations[0];
  if (!firstLocation?.id) return [];

  const barbers = await fetchJson<BarberDto[]>(
    `/booking/barbers/${encodeURIComponent(firstLocation.id)}`
  );
  if (!barbers) return [];

  return barbers
    .filter((b) => b.slug && !b.any)
    .map((barber) => entry(`${base}/barbers/${barber.slug}`, 0.7, 'weekly'));
}

/** Article entries */
export async function getArticleEntries(base: string): Promise<MetadataRoute.Sitemap> {
  const articles = await fetchJson<PublishedArticle[]>('/content/articles?limit=50');
  if (!articles) return [];

  return articles.map((a) => {
    const url = `${base}/blog/${a.slug}`;
    return {
      url,
      changeFrequency: 'daily' as const,
      priority: 0.8,
      lastModified: a.updatedAt
        ? new Date(a.updatedAt)
        : a.publishedAt
        ? new Date(a.publishedAt)
        : undefined,
    };
  });
}