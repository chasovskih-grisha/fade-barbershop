import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/metadata';
import { BarberAuthGate } from './barber-auth-gate';

// T-2600b: кабінет барбера — приватний сегмент, тому noindex. Метадані живуть
// у серверному layout, авторизація — у клієнтському BarberAuthGate.
export const metadata: Metadata = pageMetadata({
  title: 'Кабінет барбера — Fade',
  description: 'Розклад, візити й клієнти барбера в мережі барбершопів Fade.',
  path: '/barber',
  noIndex: true,
});

export default function BarberLayout({ children }: { children: React.ReactNode }) {
  return <BarberAuthGate>{children}</BarberAuthGate>;
}
