import type { ReactNode } from 'react';

// Первинна дія кроку тримається в зоні великого пальця на мобільному:
// липка панель знизу з safe-area inset; з sm екранів — звичайний рядок.
export function StepFooter({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-0 z-10 -mx-4 border-t border-line bg-surface-base/95 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
      <div className="flex flex-col gap-2 sm:items-end">{children}</div>
    </div>
  );
}
