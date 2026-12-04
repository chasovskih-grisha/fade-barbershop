'use client';

import { useEffect, useState } from 'react';
import { SECTIONS } from './sections';

/** Зміст документа. На desktop лишається на екрані й підсвічує розділ у полі зору. */
export function SectionNav() {
  const [active, setActive] = useState(SECTIONS[0]?.id ?? 'brand');

  useEffect(() => {
    const nodes = SECTIONS.map((section) => document.getElementById(section.id)).filter(
      (node): node is HTMLElement => node !== null
    );
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActive(visible.target.id);
      },
      { rootMargin: '-12% 0px -70% 0px', threshold: [0.15, 0.4] }
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <nav aria-label="Розділи дизайн-системи" className="min-w-0 lg:sticky lg:top-24">
      <p className="mb-3 hidden text-caption font-medium text-fg-muted lg:block">
        Зміст
      </p>
      <ol className="flex max-w-full gap-1 overflow-x-auto pb-2 lg:max-w-none lg:flex-col lg:overflow-visible lg:pb-0">
        {SECTIONS.map((section, index) => {
          const current = active === section.id;
          return (
            <li key={section.id} className="shrink-0 lg:shrink">
              <a
                href={`#${section.id}`}
                aria-current={current ? 'true' : undefined}
                className={`flex items-baseline gap-2 rounded-input px-3 py-2 text-caption transition-colors hover:bg-interactive hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue ${current ? 'bg-interactive text-fg' : 'text-fg-secondary'}`}
              >
                <span className="tabular-nums text-fg-muted">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="whitespace-nowrap">{section.nav}</span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}