import React from 'react';
import { Link } from '@/routing';

export function HomeInstantGiftCardPromo() {
  return (
    <section
      className="relative overflow-hidden rounded-[var(--radius-card)] bg-surface border border-line p-8 md:p-10 shadow-lg"
    >
      {/* Ambient background: subtle surface accent */}
      <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-surface-sunken/20 rounded-full pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex flex-col gap-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-pill bg-surface-sunken/10 px-3.5 py-1.5 text-caption font-semibold uppercase text-fg w-fit">
            <span>🎁 Цифровий подарунковий сертифікат FADE</span>
          </div>
          <h2 className="text-h3 font-display font-semibold text-fg">
            Ідеальний подарунок для близької людини або колеги за 60 секунд
          </h2>
          <p className="text-body text-fg-secondary">
            Оформіть миттєвий подарунковий сертифікат на будь-яку послугу чи номінал. Елегантне
            цифрове оформлення, доставка в месенджер та безстрокова дія у будь-якій студії мережі.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 shrink-0 w-full md:w-auto">
          <Link
            href="/shop"
            className="inline-flex h-12 w-full sm:w-auto items-center justify-center rounded-input bg-accent px-7 text-body font-semibold text-accent-fg hover:opacity-90 transition-all shadow-md"
          >
            Обрати сертифікат &rarr;
          </Link>
          <Link
            href="/services"
            className="inline-flex h-12 w-full sm:w-auto items-center justify-center rounded-input border border-line px-6 text-body font-medium text-fg hover:bg-interactive transition-all"
          >
            Меню послуг
          </Link>
        </div>
      </div>
    </section>
  );
}