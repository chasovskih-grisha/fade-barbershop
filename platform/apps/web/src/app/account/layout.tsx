import React from 'react';
import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/metadata';
import { AccountShell } from './components/AccountShell';

// Кабінет клієнта — приватний сегмент: не індексуємо (сторінка за авторизацією).
// Guard по авторизації — у клієнтському AccountShell, тут лише метадані й каркас.
// T-2600b: без цього export кабінет потрапляв в індекс як тонка копія сайту.
export const metadata: Metadata = pageMetadata({
  title: 'Кабінет клієнта — Fade',
  description: 'Ваші візити, бонуси й налаштування профілю в мережі барбершопів Fade.',
  path: '/account',
  noIndex: true,
});

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return <AccountShell>{children}</AccountShell>;
}
