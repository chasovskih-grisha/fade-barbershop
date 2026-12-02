'use client';

import Link from 'next/link';
import { Icon } from '@fade/ui';
import { BOOKING_HREF, NAV_ITEMS } from './nav-items';
import { HeaderAccountLink } from './HeaderAccountLink';
import { MobileNav } from './MobileNav';
import { siteContacts } from '@/lib/site-config';
import { BrandLockup } from './BrandLockup';
import { useState } from 'react';

const linkClass =
  'rounded-input px-2 py-1 text-body text-fg-secondary transition-colors hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue';

const SERVICE_CATEGORIES = [
  { label: 'Стрижки', items: ['Класична стрижка', 'Fade стрижка', 'Стрижка + борода'] },
  { label: 'Борода', items: ['Моделювання бороди', 'Королівське гоління', 'Тримінг'] },
  { label: 'Догляд', items: ['Миття та масаж', 'Гарячий компрес', 'Стилінг'] },
];

export function SiteHeader({ bookingOpen = true }: { bookingOpen?: boolean }) {
  const [phone] = siteContacts();
  const [servicesOpen, setServicesOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-line-strong/60 bg-surface-base/85 backdrop-blur-2xl shadow-lg">
      <div className="relative mx-auto flex h-16 max-w-container items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center">
          <BrandLockup />
        </Link>

        <nav aria-label="Основна навігація" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            if (item.label === 'Послуги') {
              return (
                <div
                  key={item.href}
                  className="relative"
                  onMouseEnter={() => setServicesOpen(true)}
                  onMouseLeave={() => setServicesOpen(false)}
                >
                  <Link
                    href={item.href}
                    className={linkClass}
                    onFocus={() => setServicesOpen(true)}
                    onBlur={() => setServicesOpen(false)}
                  >
                    {item.label}
                  </Link>
                  {servicesOpen && (
                    <div className="absolute left-0 top-full z-50 mt-2 w-72 rounded-card border border-line-strong bg-surface-raised p-4 shadow-2xl">
                      <div className="grid grid-cols-1 gap-4">
                        {SERVICE_CATEGORIES.map((cat) => (
                          <div key={cat.label}>
                            <h3 className="mb-2 text-caption font-bold uppercase tracking-wider text-accent-blue">
                              {cat.label}
                            </h3>
                            <ul className="space-y-1">
                              {cat.items.map((item) => (
                                <li key={item}>
                                  <Link
                                    href="/services"
                                    className="block rounded-input px-2 py-1 text-body text-fg-secondary transition-colors hover:bg-surface-sunken hover:text-fg"
                                  >
                                    {item}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                        <Link
                          href="/services"
                          className="mt-2 block rounded-input border border-line px-3 py-2 text-center text-caption font-semibold text-accent transition-colors hover:bg-accent hover:text-accent-fg"
                        >
                          Всі послуги →
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              );
            }
            return (
              <Link key={item.href} href={item.href} className={linkClass}>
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
              className="inline-flex h-11 items-center justify-center rounded-input bg-accent px-5 text-body font-semibold text-accent-fg transition-all duration-300 hover:bg-fg-secondary hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]"
            >
              Записатися
            </Link>
          )}
        </div>

        <MobileNav bookingOpen={bookingOpen} />
      </div>
    </header>
  );
}