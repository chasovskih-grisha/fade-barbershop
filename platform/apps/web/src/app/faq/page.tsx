import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/metadata';
import { FaqGrid } from '@/app/components/faq/FaqGrid';

export const metadata: Metadata = pageMetadata({
  title: 'Часті запитання Fade',
  description:
    'Відповіді на найпоширенні запитання про запис, послуги,{currency} та вміст у barbershop Fade.',
  path: '/faq',
});

export default function FaqPage() {
  return (
    <div className="mx-auto flex max-w-container py-20 md:py-24 px-4">
      <FaqGrid />
    </div>
  );
}