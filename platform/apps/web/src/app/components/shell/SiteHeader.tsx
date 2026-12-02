'use client';

import Link from 'next/link';
import { Icon } from '@fade/ui';
import { BOOKING_HREF, NAV_ITEMS } from './nav-items';
import { HeaderAccountLink } from './HeaderAccountLink';
import { MobileNav } from './MobileNav';
import { siteContacts } from '@/lib/site-config';
import { BrandLockup } from './BrandLockup';
import { useState } from 'react';
import { ThemeToggleButton } from '@/app/theme/theme-toggle';

const linkClass =
  'rounded-input px-2 py-1 text-body text-fg-secondary transition-colors hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue';

const SERVICE_CATEGORIES = [
  { label: 'Стрижки', items: ['Класична стрижка', 'Fade стрижка', 'Стрижка + борода'] },
  { label: 'Борода', items: ['Моделювання бороди', 'Королівське гоління', 'Тримінг'] },
  { label: 'Догляд', items: ['Миття та масаж', 'Гарячий компрес', 'Стилінг'] },
];

export function SiteHeader({ bookingOpen = true }: { bookingOpen?: boolean }) {
  const [phone] = siteContacts();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [hoveredCategory, setHoveredCategory] = useState('');

  return (
    <header 
      className="sticky top-0 z-30 border-b border-border-default/60 bg-surface-raised/80 backdrop-blur-xl shadow-xl"
    >
      <div className="relative mx-auto flex h-16 max-w-container items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center">
          <BrandLockup />
        </Link>

        <nav 
          aria-label="Основна навігація" 
          className="hidden items-center gap-1 md:flex 
                     hover-scale 
                     [&>*:not(.booking-cta)]:hover:text-text-primary"
        >
          {NAV_ITEMS.map((item) => {
            if (item.label === 'Послуги') {
              return (
                <div
                  key={item.href}
                  className="relative"
                  onMouseEnter={() => setHoveredCategory('services')}
                  onMouseLeave={() => setHoveredCategory('')}
                  onFocus={() => setHoveredCategory('services')}
                  onBlur={() => setHoveredCategory('')}
                >
                  <Link
                    href={item.href}
                    className={linkClass}
                    onMouseEnter={() => setHoveredCategory('services')}
                    onMouseLeave={() => setHoveredCategory('')}
                  >
                    {item.label}
                  </Link>
                  {hoveredCategory === 'services' && (
                    <div 
                      className="absolute left-0 top-full z-50 mt-2 w-80 rounded-card border border-border-strong bg-surface-base p-6 shadow-3xl"
                      role="menu"
                      aria-orientation="vertical"
                      aria-label="Категорії послуг"
                    >
                      <div className="grid grid-cols-1 gap-4 mb-6">
                        {SERVICE_CATEGORIES.map((cat) => (
                          <div key={cat.label} className="group">
                            <h3 
                              className="mb-2 text-caption font-bold uppercase tracking-wider text-accent-primary text-xs"
                            >
                              {cat.label}
                            </h3>
                            <ul className="space-y-1.5">
                              {cat.items.map((item) => (
                                <li key={item}>
                                  <Link
                                    href="/services"
                                    className="block rounded-input px-3 py-1 text-body text-fg-secondary transition-colors hover:bg-surface-raised hover:text-text-primary"
                                  >
                                    {item}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                        <div>
                          <Link
                            href="/services"
                            className="mt-2 block rounded-input border border-border-strong px-5 py-2 text-center text-caption font-semibold text-accent-primary transition-colors hover:bg-gold hover:text-text-primary"
                          >
                            Всі послуги →
                          </Link>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            }
            return (
              <Link 
                key={item.href} 
                href={item.href} 
                                  className={linkClass + ' nav-link'}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {phone && (
            <a
              href={phone.href}
              className="inline-flex items-center gap-1.5 rounded-input px-2 py-1 text-body text-fg-secondary transition-colors hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
            >
              <Icon name="phone" size={16} />
              {phone.value}
            </a>
          )}
          <HeaderAccountLink />
          {bookingOpen && (
            <Link 
              href={BOOKING_HREF}
              className="inline-flex h-11 items-center justify-center rounded-input px-5 text-body font-semibold text-accent-primary transition-all duration-300 hover:bg-surface-raised hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] booking-cta"
            >
              Записатися
            </Link>
          )}
          <ThemeToggleButton />
        </div>

        <MobileNav bookingOpen={bookingOpen} />
      </div>
    </header>
  );
}