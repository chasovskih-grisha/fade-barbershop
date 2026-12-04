'use client';

import { Link } from '@/routing';
import type { ReactNode } from 'react';
import { cn } from '@fade/ui';
import { ACTION_LINK_CLASS } from './ActionLink';
import { trackEvent } from '@/lib/analytics/analytics-core';

// Кнопка запису з профілю майстра: та сама форма, що ActionLink, плюс подія
// кліку з barber_id, щоб воронка довідник → профіль → запис була вимірною.
export function BarberBookLink({
  href,
  barberId,
  children,
  className,
}: {
  href: string;
  barberId: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      onClick={() => trackEvent('barber_book_clicked', { barber_id: barberId })}
      className={cn(
        ACTION_LINK_CLASS,
        'bg-accent text-accent-fg hover:bg-fg-secondary',
        className
      )}
    >
      {children}
    </Link>
  );
}
