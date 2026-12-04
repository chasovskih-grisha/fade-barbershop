import type { Metadata } from 'next';
import { getLocations } from '@/lib/api/locations';
import { isBookingOpen } from '@/lib/api/booking-readiness';
import { pageMetadata } from '@/lib/metadata';
import { BlogTeaser } from '@/app/components/BlogTeaser';
import { HomeHero } from '@/app/components/home/HomeHero';
import { HomePreparingHero } from '@/app/components/home/HomePreparingHero';
import { QuickBookingBar } from '@/app/components/home/QuickBookingBar';
import { HomePillars } from '@/app/components/home/HomePillars';
import { HomeServices } from '@/app/components/home/HomeServices';
import { HomeFAQ } from '@/app/components/home/HomeFAQ';
import { HomeBrandStory } from '@/app/components/home/HomeBrandStory';
import { HomeNearestLocation } from '@/app/components/home/HomeNearestLocation';
import { buildHomeJsonLd } from './homeJsonLd';
import { Link } from '@/routing';

export const metadata: Metadata = pageMetadata({
  title: 'Fade — приватний барбершоп у Києві',
  description:
    'Мережа приватних барбершопів Fade. Точність форми, спокій і якість центру Києва поруч із домом. Онлайн-запис відкривається разом із першою студією.',
  path: '/',
});

export default async function HomePage() {
  const locations = await getLocations();
  const nearestLocation = locations.state === 'ok' ? locations.data[0] : undefined;
  const bookingOpen = isBookingOpen(locations);
  const jsonLd = buildHomeJsonLd();

  if (!bookingOpen) {
    return (
      <div className="mx-auto flex max-w-container flex-col gap-20 px-4 py-10 md:py-16">
        <HomePreparingHero />
        <HomePillars />
        <HomeBrandStory />
        <BlogTeaser />
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-container flex-col gap-20 px-4 py-10 md:gap-24 md:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="flex flex-col gap-0">
        <HomeHero />
        <QuickBookingBar />
      </div>
      <HomePillars />
      <HomeServices />
      <HomeBrandStory />
      {nearestLocation !== undefined && <HomeNearestLocation location={nearestLocation} />}
      <HomeFAQ />
      <BlogTeaser />
      <section className="rounded-[2rem] border border-line/70 bg-surface-raised px-6 py-10 text-center md:px-10 md:py-14">
        <p className="text-caption font-semibold uppercase tracking-[0.2em] text-fg-muted">Готові до візиту?</p>
        <h2 className="mt-4 font-display text-h3 font-semibold tracking-[-0.02em] text-fg md:text-h2">Час для гарного вигляду без зайвого шуму.</h2>
        <p className="mx-auto mt-4 max-w-2xl text-bodyLg leading-8 text-fg-secondary">Оберіть послугу, майстра та зручний час — запис займає менше хвилини.</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/booking" className="inline-flex h-12 items-center justify-center rounded-input bg-accent px-7 text-body font-semibold text-accent-fg transition-all hover:-translate-y-px hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue">Записатися</Link>
          <Link href="/locations" className="inline-flex h-12 items-center justify-center rounded-input border border-line-strong bg-interactive/50 px-7 text-body font-medium text-fg transition-colors hover:bg-interactive-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue">Переглянути студії</Link>
        </div>
      </section>
    </div>
  );
}
