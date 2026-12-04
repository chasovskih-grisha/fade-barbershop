import { Link } from '@/routing';
import type { ReactNode } from 'react';
import { buttonClass, cn } from '@fade/ui';

export function ActionLink({
  href,
  children,
  variant = 'primary',
  className,
}: {
  href: string;
  children: ReactNode;
  variant?: 'primary' | 'secondary';
  className?: string;
}) {
  return (
    <Link href={href} className={cn(buttonClass({ variant, size: 'lg' }), className)}>
      {children}
    </Link>
  );
}
