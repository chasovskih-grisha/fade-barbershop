import Link from 'next/link';
import { BarberBookLink } from '@/app/components/BarberBookLink';
import { ShareBarberButton } from '@/app/components/ShareBarberButton';
import { BarberProfileAnalytics } from './BarberProfileAnalytics';
import { BarberPortrait } from '../BarberPortrait';
import { BarberProfileFacts } from './BarberProfileFacts';
import { BarberServices } from './BarberServices';
import { BarberGalleryPlaceholder, BarberReviewsPlaceholder } from './BarberSections';
import { BarberStructuredData } from './BarberStructuredData';
import { BarberBreadcrumb } from '../BarberBreadcrumb';
import type { Service } from '@/lib/api/catalog';
import type { LoadableList } from '@/lib/api/loadable';
import type { Barber } from '@/lib/api/staff';

// T-4860: профіль майстра — editorial portfolio layout
// 1. Hero portrait + name + role + bio + BarberProfileFacts
// 2. Studios section (T-4861a) — conditional, one link per studio assignment
// 3. Portfolio gallery section
// 4. Availability calendar section (no data-region)
// 5. Reviews + ratings section
// 6. Services pricing section
// 7. Actions (Book + Share)
// 8. Mobile booking bar

export function BarberDetailContent({
  barber,
  services,
}: {
  barber: Barber;
  services: LoadableList<Service>;
}) {
  const bookHref = `/booking?barber=${barber.id}`;

  return (
    <div className="mx-auto flex w-full max-w-container flex-col gap-8 px-4 py-10 pb-28 md:pb-10">
      <BarberStructuredData barber={barber} />
      <BarberProfileAnalytics
        barberId={barber.id}
        studioCount={barber.studios?.length ?? 0}
      />

      <BarberBreadcrumb current={barber.name} />

      {/* =========================
          HERO PORTRAIT + NAME + ROLE + BIO + FACTS
          ========================= */}
      <div className="grid lg:grid-cols-2 gap-8 items-center">
        <div data-region="portrait" className="lg:col-span-1">
          <BarberPortrait
            name={barber.name}
            photoUrl={barber.photoUrl}
            sizes="(max-width: 768px) 100vw, 420px"
            className="rounded-2xl object-cover"
          />
        </div>

        <div data-region="name">
          <span className="text-xs uppercase text-accent font-semibold block mb-2">
            {barber.role || 'Барбер'}
          </span>
          <h1 className="font-display text-h2 font-bold text-fg mb-2">
            {barber.name}
          </h1>
          {barber.bio && (
            <p className="text-bodyLg text-fg-secondary mb-6">
              {barber.bio}
            </p>
          )}
          <BarberProfileFacts barber={barber} />
        </div>
      </div>

      {/* =========================
          STUDIOS (T-4861a): one link per studio assignment
          ========================= */}
      {barber.studios && barber.studios.length > 0 && (
        <section
          data-region="studios"
          aria-labelledby="barber-studios"
          className="flex flex-col gap-3"
        >
          <h2 id="barber-studios" className="font-display text-h3">
            Студії, де працює {barber.name}
          </h2>
          <ul className="flex flex-wrap gap-3">
            {barber.studios.map((studio) => (
              <li key={studio.code}>
                <Link
                  href={`/locations/${studio.code}`}
                  className="inline-flex items-center rounded-pill border border-line px-4 py-2 text-body text-fg transition-colors hover:bg-interactive"
                >
                  {studio.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* =========================
          SERVICES PRICING
          ========================= */}
      <div data-region="services">
        <h2 className="font-display text-h3 font-bold text-fg mb-4">
          Послуги та ціни
        </h2>
        <BarberServices services={services} />
      </div>

      {/* =========================
          PORTFOLIO GALLERY
          ========================= */}
      <section
        data-region="portfolio"
        aria-labelledby="barber-portfolio"
        className="pt-6 border-t border-surface-raised/30"
      >
        <h2 id="barber-portfolio" className="font-display text-h3 font-bold text-fg mb-4">
          Портфоліо та роботи
        </h2>
        <BarberGalleryPlaceholder name={barber.name} />
      </section>

      {/* =========================
          AVAILABILITY CALENDAR
          ========================= -->
        <p className="text-fg-secondary mb-6">
          Графік роботи буде доступний після вибору послуги. Обирайте слот у
          підтвердження запису.
        </p>
        <div className="p-6 bg-surface-raised/50 rounded-2xl">
          <p className="text-fg-secondary">
            Календар доступності показується після вибору послуги.
          </p>
        </div>
      </section>

      {/* =========================
          REVIEWS + RATINGS
          ========================= */}
      <section
        data-region="reviews"
        aria-labelledby="barber-reviews"
        className="pt-6 border-t border-surface-raised/30"
      >
        <h2 id="barber-reviews" className="font-display text-h3 font-bold text-fg mb-4">
          Відгуки
        </h2>
        <BarberReviewsPlaceholder />
      </section>

      {/* =========================
          ACTIONS (Book + Share)
          ========================= */}
      <div
        data-region="actions"
        className="pt-6 flex flex-col sm:flex-row gap-4 md:gap-6 md:items-end"
      >
        <BarberBookLink href={bookHref} barberId={barber.id} className="w-full md:w-auto">
          Записатися до цього барбера
        </BarberBookLink>

        <ShareBarberButton barber={barber} />

        <Link
          href="/services"
          className="inline-flex h-12 w-full items-center justify-center rounded-input border border-line px-6 font-text text-body font-medium text-fg transition-colors hover:bg-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue md:w-auto"
        >
          Переглянути послуги та ціни
        </Link>
      </div>

      {/* =========================
          MOBILE BOOKING BAR
          ========================= */}
      <div
        data-region="book-mobile"
        className="fixed inset-x-0 bottom-0 border-t border-line bg-surface px-4 py-3 md:hidden"
      >
        <BarberBookLink href={bookHref} barberId={barber.id} className="w-full">
          Записатися до цього барбера
        </BarberBookLink>
      </div>
    </div>
  );
}