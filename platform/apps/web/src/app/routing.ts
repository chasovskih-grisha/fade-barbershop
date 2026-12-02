/**
 * Routing configuration for the Fade website.
 * 
 * Defines all public routes, navigation items, and URL structure.
 * Serves as the single source of truth for route definitions (T-4701).
 */

export interface RouteMeta {
  title: string;
  description: string;
  noIndex?: boolean;
}

export interface NavItem {
  href: string;
  label: string;
  description?: string;
}

/** All top-level navigation routes */
export const NAV_ITEMS = [
  { href: '/', label: 'Головна', description: 'Основна сторінка barbershop chain Fade' },
  { href: '/about', label: 'Про нас', description: 'Story бренду та наша мета' },
  { href: '/services', label: 'Послуги', description: 'Весь список послуг та ціни' },
  { href: '/locations', label: 'Локації', description: 'Наші барбершопи в Києві' },
  { href: '/barbers', label: 'Барбери', description: 'Профільні майстри Fade' },
  { href: '/blog', label: 'Блог', description: 'Статті про стрижки, стиль і догляд' },
  { href: '/faq', label: 'Часті запитання', description: 'Відповіді на поширені питання' },
];

/** CTA booking link */
export const BOOKING_HREF = '/booking';

/** Service category filters for hover menus */
export const SERVICE_CATEGORIES = [
  { label: 'Стрижки', href: '/services', items: ['Класична стрижка', 'Fade стрижка', 'Стрижка + борода'] },
  { label: 'Борода', href: '/services', items: ['Моделювання бороди', 'Королівське гоління', 'Тримінг'] },
  { label: 'Догляд', href: '/services', items: ['Миття та масаж', 'Гарячий компрес', 'Стилінг'] },
];

/** Footer links */
export const FOOTER_LINKS = [
  { href: '/', label: 'Головна' },
  { href: '/about', label: 'Про нас' },
  { href: '/services', label: 'Послуги' },
  { href: '/locations', label: 'Локації' },
  { href: '/barbers', label: 'Барбери' },
  { href: '/blog', label: 'Блог' },
  { href: '/faq', label: 'Часті запитання' },
];

/** API base URL for dynamic page data */
export const API_BASE = process.env.WEB_API_URL ?? 'http://localhost:13000';

/** Revalidate time for dynamic sitemap entries (seconds) */
export const REVALIDATE = 300;