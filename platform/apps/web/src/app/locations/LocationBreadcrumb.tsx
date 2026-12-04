import { Link } from '@/routing';
import { cn } from '@fade/ui';

export function LocationBreadcrumb({ current, className }: { current?: string; className?: string }) {
  return (
    <nav aria-label="Навігаційний ланцюжок" className={cn('text-caption text-fg-secondary', className)}>
      <ol className="flex flex-wrap items-center gap-2">
        <li>
          <Link href="/" className="hover:text-fg transition-colors">Головна</Link>
        </li>
        <li aria-hidden="true">/</li>
        <li>
          {current ? (
            <Link href="/locations" className="hover:text-fg transition-colors">Локації</Link>
          ) : (
            <span aria-current="page">Локації</span>
          )}
        </li>
        {current && (
          <>
            <li aria-hidden="true">/</li>
            <li><span aria-current="page">{current}</span></li>
          </>
        )}
      </ol>
    </nav>
  );
}
