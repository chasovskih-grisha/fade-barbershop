import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/metadata';

// T-2600b: /widget — вбудована поверхня для чужих сайтів, не сторінка каталогу.
// Без цього layout віджет індексувався як самостійна сторінка сайту.
export const metadata: Metadata = pageMetadata({
  title: 'Віджет запису — Fade',
  description: 'Вбудований віджет запису до барбершопів Fade: вибір послуги, майстра й часу.',
  path: '/widget',
  noIndex: true,
});

export default function WidgetLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
