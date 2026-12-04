import { Link } from '@/routing';
import { Icon } from '@fade/ui';
import { NAV_ITEMS } from './nav-items';
import { siteContacts, siteSocials } from '@/lib/site-config';
import { BrandLockup } from './BrandLockup';

const columnTitle = 'text-caption font-semibold uppercase tracking-[0.18em] text-fg-muted';

export function SiteFooter() {
  const contacts = siteContacts();
  const socials = siteSocials();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-20 border-t border-line/80 bg-surface-base">
      <div className="mx-auto grid max-w-container gap-10 px-4 py-14 md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)_minmax(0,0.8fr)]">
        <div className="flex flex-col gap-5">
          <Link href="/" className="flex items-center rounded-input focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue">
            <BrandLockup />
          </Link>
          <p className="max-w-sm text-body text-fg-secondary">
            Приватні барбершопи Fade у Києві. Два крісла, точна геометрія стрижки й спокійний сервіс без конвеєра.
          </p>
          {socials.length > 0 && (
            <ul className="flex items-center gap-2" aria-label="Соціальні мережі">
              {socials.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.label}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-input border border-line/70 text-fg-secondary transition-colors hover:border-line-strong hover:bg-interactive hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
                  >
                    <Icon name={social.icon} size={16} />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <nav aria-label="Навігація у футері" className="flex flex-col gap-4">
          <h2 className={columnTitle}>Навігація</h2>
          <ul className="flex flex-col gap-3">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-body text-fg-secondary transition-colors hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-4">
          <h2 className={columnTitle}>Контакти</h2>
          {contacts.length > 0 ? (
            <ul className="flex flex-col gap-3">
              {contacts.map((contact) => (
                <li key={contact.label} className="flex items-start gap-3 text-body text-fg-secondary">
                  <Icon name={contact.icon} size={16} className="mt-0.5 shrink-0 text-fg-muted" />
                  {contact.href ? (
                    <a
                      href={contact.href}
                      className="transition-colors hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
                    >
                      {contact.value}
                    </a>
                  ) : (
                    <span>{contact.value}</span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-body text-fg-secondary">Деталі першої студії зʼявляться перед відкриттям.</p>
          )}
        </div>
      </div>
      <div className="border-t border-line/70">
        <div className="mx-auto flex max-w-container flex-col gap-2 px-4 py-5 text-caption text-fg-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Fade. Усі права захищено.</p>
          <p>Київ, Україна</p>
        </div>
      </div>
    </footer>
  );
}
