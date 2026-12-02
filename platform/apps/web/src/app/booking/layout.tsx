import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/metadata';
import { ThemeToggle } from '@/app/components/ThemeToggle';

// Флоу запису — приватний сегмент (обрізається в CRM, не в індексі).

export const metadata: Metadata = pageMetadata({
  title: 'Запис',
  description: 'Онлайн-запис у барбершоп Fade.',
  path: '/booking',
  noIndex: true,
});

export default function BookingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="fixed right-4 top-4 z-50">
        <ThemeToggle />
      </div>
      {children}
    </>
  );
}
