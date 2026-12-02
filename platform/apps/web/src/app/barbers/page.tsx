import type { Metadata } from 'next';
import { getBarbersByStudio } from '@/lib/api/studio-directory';
import { pageMetadata } from '@/lib/metadata';
import { BarbersPageBody } from './BarbersPageBody';

// T-4854: опис маршруту обіцяв портфоліо, ціни та вільні вікна, яких немає в
// даних. Лишається те, що сторінка справді показує — команда студії та профілі.
export const metadata: Metadata = pageMetadata({
  title: 'Майстри — Fade Atelier',
  description:
    'Майстри Fade: команда студії, імена, досвід і спеціалізації барберів у кожній студії.',
  path: '/barbers',
});

export default async function BarbersPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; q?: string; studio?: string }>;
}) {
  // T-4857a продовжений: фільтр, пошук і студія приходять з адреси, тож
  // добірка має посилання і переживає оновлення сторінки.
  const params = (await searchParams) ?? {};
  // T-4852a: спершу кожна активна студія, потім її люди — довідник більше не
  // показує ростер першої локації під назвою мережі.
  const result = await getBarbersByStudio();
  return <BarbersPageBody result={result} params={params} />;
}
