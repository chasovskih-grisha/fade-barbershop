import { useEffect, useRef, type RefObject } from 'react';

/**
 * Закриває спливний блок, коли mousedown стався поза його контейнером.
 * Слухач ставиться один раз: останній `onOutside` береться з рефа, тож
 * інлайн-стрілка в компоненті не перепідписує документ щорендера.
 */
export function useCloseOnOutsideClick(
  containerRef: RefObject<HTMLElement | null>,
  onOutside: () => void
): void {
  const latest = useRef(onOutside);

  useEffect(() => {
    latest.current = onOutside;
  }, [onOutside]);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      const element = containerRef.current;
      if (element && !element.contains(event.target as Node)) latest.current();
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [containerRef]);
}
