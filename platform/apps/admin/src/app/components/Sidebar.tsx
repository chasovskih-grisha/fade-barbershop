'use client';

import { Badge, Button, Icon } from '@fade/ui';
import { Wordmark } from './BrandWordmark';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { SidebarDrawer } from './sidebar-drawer';
import { isActivePath, NAV } from './SidebarNav';
import { breakpointBelow, ADMIN_LG_PX, useViewport } from '@fade/ui';

/** Sidebar — адаптивна навігація адмінки: іконки на вузьких екранах,
 *   повні назви `lg` і вище, мобільний drawer через Sheet.
 *   Стан відкриття винесено в AdminShell, тож drawer не «заховує» контент
 *   без участі батьківського фрейму.
 */
export default function Sidebar(props: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  narrow?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { open, onOpenChange, narrow: parentNarrow } = props;
  const { breakpoint } = useViewport();
  const narrow = parentNarrow ?? breakpointBelow(breakpoint, ADMIN_LG_PX);
  const wasPreviouslyNarrow = useRef(narrow);

  // Закриття drawer, коли вікно стає достатньо широким (наприклад, під час
  // resize в тестах або на живому сайті). Sidebar сам закриває drawer,
  // коли вікно стало широким і коли не керується ззовні через `parentNarrow`.
  // Коли breakpoint змінюється, narrow також змінюється — тому ефект
  // спрацьовує і закриває drawer.
  useEffect(() => {
    if (parentNarrow === undefined && !narrow && wasPreviouslyNarrow.current) {
      onOpenChange?.(false);
    }
    wasPreviouslyNarrow.current = narrow;
  }, [breakpoint, narrow, parentNarrow, onOpenChange]);

  return (
    <>
      <SidebarDrawer
        open={Boolean(narrow && open)}
        pathname={pathname}
        onNavigate={() => onOpenChange?.(false)}
        onNewBooking={() => {
          router.push('/bookings/phone');
          onOpenChange?.(false);
        }}
      />

      {/* Постійний сайдбар — завжди присутній, але на вузьких екранах показує
       *   лише іконки (прибираємо текст і зайвий відступ). */}
      <aside
        data-testid="sidebar"
        className={
          narrow
            ? 'flex flex-col items-start gap-1 border-r border-line/80 bg-surface-raised/95 p-2'
            : 'flex flex-col items-start gap-1 border-r border-line/80 bg-surface-raised/95 p-3 lg:w-60 lg:items-stretch'
        }
        aria-label="Адмін-навігація"
      >
        <div className="mb-2 flex w-full items-center gap-2 px-2 py-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-input border border-line/80 bg-interactive/40 text-fg">
            <Icon name="scissors" size={16} aria-hidden="true" />
          </div>
          <div className={narrow ? 'sr-only lg:block' : ''}>
            <Wordmark className="inline-flex items-center gap-2" title="Fade · Admin" />
            <p className="mt-0.5 text-[11px] uppercase tracking-[0.16em] text-fg-muted">Operations</p>
          </div>
        </div>
        <nav aria-label="Адмін-панель" className="flex flex-col gap-1 w-full">
          {NAV.map((item) => (
            <Link
              key={item.path}
              href={item.path}
              aria-current={isActivePath(pathname, item.path) ? 'page' : undefined}
              title={item.label}
              className={`flex min-h-11 items-center gap-3 rounded-input min-w-0 overflow-hidden px-3 py-2 text-sm text-fg-secondary transition-colors hover:bg-interactive hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue aria-[current=page]:bg-interactive aria-[current=page]:font-medium aria-[current=page]:text-fg aria-[current=page]:shadow-sm${narrow ? '' : ' lg:px-3'}`}
            >
              <Icon name={item.icon} size={16} className="shrink-0" />
              <span className="truncate text-body text-fg hidden whitespace-nowrap sm:block lg:inline">
                {item.label}
              </span>
            </Link>
          ))}
        </nav>
        <div className="mt-auto flex w-full flex-col items-stretch gap-3 border-t border-line/70 px-1 pt-4 lg:px-2">
          <div className="hidden items-center justify-between px-2 sm:flex">
            <span className="text-[11px] uppercase tracking-[0.16em] text-fg-muted">Швидка дія</span>
            <Badge tone="accent" className="w-fit">AI</Badge>
          </div>
          <Button
            variant="primary"
            size="md"
            aria-label="Новий запис"
            onClick={() => router.push('/bookings/phone')}
            className="w-full justify-center"
          >
            <Icon name="phone" size={16} className="shrink-0" />
            <span className="hidden sm:inline">Новий запис</span>
          </Button>
        </div>
      </aside>
    </>
  );
}
