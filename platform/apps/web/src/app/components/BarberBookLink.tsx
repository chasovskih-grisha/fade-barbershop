'use client';

import { Link } from '@/routing';
import type { ReactNode } from 'react';
import { buttonClass, cn } from '@fade/ui';
import { trackEvent } from '@/lib/analytics/analytics-core';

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
      className={cn(buttonClass({ size: 'lg' }), className)}
    >
      {children}
    </Link>
  );
}
