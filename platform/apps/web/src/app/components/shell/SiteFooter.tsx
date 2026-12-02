import Link from 'next/link';
import { Icon } from '@fade/ui';
import { NAV_ITEMS } from './nav-items';
import { siteContacts, siteSocials } from '@/lib/site-config';
import { BrandLockup } from './BrandLockup';

const columnTitle = 'font-display text-h4 text-text-primary';

export function SiteFooter() {
  const contacts = siteContacts();
  const socials = siteSocials();

  return (
    <footer 
      className="mt-16 border-t border-border-default/60 bg-surface-base/80 relative overflow-hidden"
    >
      <div 
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-32 bg-accent-primary/10 rounded-full blur-3xl pointer-events-none"
      />
      <div className="mx-auto max-w-screen-xl gap-8 px-4 py-12 md:grid-cols-3">
        <div className="flex flex-col gap-3">
          <Link href="/" className="flex items-center">
            <BrandLockup />
          </Link>
          <p className="text-body text-text-secondary">Мережа барбершопів. Запис — за 10 секунд.</p>
          {socials.length > 0 && (
            <ul 
              className="flex items-center gap-2 flex-wrap" 
              aria-label="Соціальні мережі"
            >
              {socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.label}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border-default/50 bg-transparent transition-colors hover:bg-surface-raised hover:text-accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary focus-visible:ring-offset-2"
                  >
                    <Icon name={social.icon} size={16} />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        {contacts.length > 0 && (
          <div className="flex flex-col gap-3">
            <h2 className={columnTitle}>Контакти</h2>
            <ul className="flex flex-col gap-2 text-body text-text-secondary">
              {contacts.map((contact) => (
                <li key={contact.label} className="flex items-start gap-2">
                  <Icon 
                    name={contact.icon} 
                    size={16} 
                    className="mt-0.5 text-text-muted"
                  />
                  {contact.href ? (
                    <a
                      href={contact.href}
                      className="underline decoration-text-primary underline-offset-4 transition-colors hover:text-accent-primary"
                    >
                      {contact.value}
                    </a>
                  ) : (
                    <span>{contact.value}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        <nav 
          aria-label="Навігація у футері" 
          className="flex flex-col gap-3"
        >
          <h2 className={columnTitle}>Сторінки</h2>
          <ul className="flex flex-col gap-2">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-body text-text-secondary transition-colors hover:text-accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-primary focus-visible:ring-offset-2"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}