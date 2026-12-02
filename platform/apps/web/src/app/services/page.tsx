import type { Metadata } from 'next';
import { EmptyState } from '@fade/ui';
import { getServices } from '@/lib/api/catalog';
import { pageMetadata } from '@/lib/metadata';
import { ErrorState } from '@/app/components/states/ErrorState';
import { ActionLink } from '@/app/components/ActionLink';
import { BOOKING_OPENS_SOON_TEXT } from '@/lib/booking-availability';
import { ServiceCard } from './ServiceCard';
import { ServicesPageHeader } from './ServicesPageHeader';
import { buildServicesJsonLd } from './services-json-ld';

export const metadata: Metadata = pageMetadata({
  title: 'Послуги — Fade Atelier',
  description:
    'Меню послуг барбершопу Fade: чоловічі стрижки, моделювання бороди, догляд та фірмові ритуали.',
  path: '/services',
});

export default async function ServicesPage() {
  const result = await getServices();
  const jsonLd = result.state === 'ok' ? buildServicesJsonLd(result.data) : null;

  return (
    <div className="mx-auto flex max-w-container flex-col gap-14 px-4 py-16 md:py-24">
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}

      {/* Hero Section */}
      <section className="pt-24 md:pt-32">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="font-display text-4xl font-bold leading-tight text-fg md:text-5xl">
            Вибір, який триває
          </h1>
          <p className="mt-4 max-w-xl mx-auto text-bodyLg text-fg-secondary">
            Мий сеанс — це не просто стрижка, це ритуал приватності, тепла та ідеальної
            геометрії. Оберіть послугу, яка підійде саме вам.
          </p>
        </div>
      </section>

      {result.state === 'error' && <ErrorState message={result.message} />}

      {result.state === 'empty' && (
        <EmptyState
          title="Послуги ще немає"
          description={BOOKING_OPENS_SOON_TEXT}
          action={
            <ActionLink href="/booking" variant="secondary" className="mt-2">
              На головну
            </ActionLink>
          }
        />
      )}

      {result.state === 'ok' && (
        <>
          <ServicesPageHeader />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {result.data.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}