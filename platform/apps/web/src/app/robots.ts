import type { MetadataRoute } from 'next';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  ? process.env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, '')
  : 'https://fade.com.ua';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/account/',
        '/booking/',
        '/login/',
        '/api/',
        '/cart/',
        '/admin/',
      ],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}