'use client';

import { useAuth } from '@/app/components/auth/AuthProvider';
import { redirect } from 'next/navigation';

// T-2600b: сегмент /barber мусить віддавати метадані (noindex), а клієнтський
// компонент не може експортувати `metadata`. Тому guard винесено сюди, а
// layout лишається серверним.
export function BarberAuthGate({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();

  // Навіть під час завантаження сесії не показуємо пусту сторінку барбера — це
  // розбіжність з адмінкою, де /admin/auth/me окремий ендпоінт. Динамічний
  // редирект тут — найпростіша збіжність із існуючим флоу клієнта.
  if (isLoading) {
    return null;
  }

  if (!user) {
    redirect('/login?next=/barber');
  }

  if (user.role !== 'barber') {
    // Барбер-сторінка — лише для ролі barber. Клієнт/адмін не мають сенсу тут;
    // редірект на профіль, а не в адмінку (адмін має свій хост/шлях).
    redirect('/account');
  }

  return <>{children}</>;
}
