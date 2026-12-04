// Metadata for the barbershop platform, with pre-launch and blog support.
// Fully operational content management requires these metas to be generatable
// per-blog-post and per-environment (pre-launch vs live).

import type { Metadata } from 'next'

// Базова OG/Twitter-пара живе окремо: Metadata.openGraph — це union з null,
// тож розгортати `baseMetadata.openGraph` напряму не дає TS.
const baseOpenGraph = {
  type: 'website' as const,
  locale: 'uk_UA',
  url: 'https://fade.com.ua',
  siteName: 'Fade',
}

const baseTwitter = {
  card: 'summary_large_image' as const,
  title: 'Fade — Profesionalna barbershop Київ',
  description:
    'Professional barbershop in Kyiv — преміум стрижки, бородинні послуги, й виgóтування.',
}

// Base metadata shared across all environments
const baseMetadata: Metadata = {
  title: {
    default: 'Fade — Profesionalna barbershop Киев',
    template: '%s | Fade',
  },
  description:
    'Professional barbershop in Kyiv — преміум стрижки, бородинні послуги, й виgóтування. Бронюйте онлайн.',
  openGraph: baseOpenGraph,
  twitter: baseTwitter,
  robots: {
    index: true,
    follow: true,
  },
}

// Pre-launch specific metadata (indexing gated, hero-focused)
export const preLaunchMetadata: Metadata = {
  ...baseMetadata,
  title: {
    default: 'Fade — Чекаємо відкриття',
    template: '%s | Fade — у розробці',
  },
  openGraph: {
    ...baseOpenGraph,
    url: 'https://fade.com.ua/pre-launch',
    images: [
      {
        url: 'https://fade.com.ua/images/hero-pre-launch.jpg',
        width: 1200,
        height: 630,
        alt: 'Fade barbershop — сторінка в підготовці до відкриття',
      },
    ],
    description:
      'Fade — професійний barbershop Київ. Ми підготовлюємося до відкриття.ostannє оновлення та бонусні послуги для ранніх клієнтів.',
  },
  twitter: {
    ...baseTwitter,
    card: 'summary',
    title: 'Fade — у розробці',
    description:
      'Fade — професійний barbershop Київ. Ми підготовлюємося до відкриття.',
  },
}

// Live specific metadata (full operation, blog, services)
export const liveMetadata: Metadata = {
  ...baseMetadata,
  openGraph: {
    ...baseOpenGraph,
    images: [
      {
        url: 'https://fade.com.ua/images/hero-live.jpg',
        width: 1200,
        height: 630,
        alt: 'Fade barbershop — головна сторінка',
      },
    ],
  },
}

// Blog post specific metadata (fully operational CMS)
export const blogPostMetadata = (opts: {
  title: string
  slug: string
  description: string
  image?: string
}): Metadata => ({
  ...baseMetadata,
  title: {
    default: `${opts.title} | Fade`,
    template: '%s | Fade',
  },
  openGraph: {
    ...baseOpenGraph,
    url: `https://fade.com.ua/blog/${opts.slug}`,
    ...(opts.image
      ? {
          images: [
            {
              url: opts.image,
              width: 1200,
              height: 630,
              alt: opts.description,
            },
          ],
        }
      : {}),
    description: opts.description,
  },
  twitter: {
    ...baseTwitter,
    title: opts.title,
    description: opts.description,
  },
})