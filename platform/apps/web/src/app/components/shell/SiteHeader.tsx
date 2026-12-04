import { Link } from '@/routing';
import { buttonClass, cn, Icon } from '@fade/ui';
import { BOOKING_HREF, NAV_ITEMS } from './nav-items';
import { HeaderAccountLink } from './HeaderAccountLink';
import { MobileNav } from './MobileNav';
import { siteContacts } from '@/lib/site-config';
import { BrandLockup } from './BrandLockup';
import { ThemeToggle } from '@/app/components/ThemeToggle';

const linkClass =
  'rounded-input px-3 py-2 text-sm font-medium text-fg-secondary transition-colors hover:text-fg hover:bg-interactive/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue';

export function SiteHeader({ bookingOpen = true }: { bookingOpen?: boolean }) {
  const [phone] = siteContacts();

  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-surface-base/88 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-container items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center rounded-input focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue">
          <BrandLockup />
        </Link>

        <nav aria-label="Основна навігація" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => (
            <Link key={item.href} href={item.href} className={linkClass}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {phone && (
            <a
              href={phone.href}
              className={cn(linkClass, 'inline-flex items-center gap-2 text-fg-muted')}
            >
              <Icon name="phone" size={16} />
              <span className="hidden lg:inline">{phone.value}</span>
            </a>
          )}
          <HeaderAccountLink />
          <ThemeToggle />
          {bookingOpen && (
            <Link href={BOOKING_HREF} className={buttonClass({ size: 'md', className: 'ml-1' })}>
              Записатися
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <MobileNav bookingOpen={bookingOpen} />
        </div>
      </div>
    </header>
  );
}
