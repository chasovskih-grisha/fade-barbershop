import { Link } from '@/routing';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getServices, getBarbersForService, getSlotsForService } from '@/lib/api/catalog';
import { pageMetadata } from '@/lib/metadata';
import { ServiceOverview } from './service-overview';
import { buildServiceFaqs, buildServiceReviews } from './service-content';
import { buildServiceJsonLd } from './service-json-ld';
import { kyivCalendarDate } from './preview-date';

// T-4808: сторінка послуги з цінами — ISR на 300 с; зміна ціни приходить вебхуком /api/revalidate.
export const revalidate = 300;

// T-250 verified service seo page
export async function generateMetadata({
  params,
}: {
  params: Promise<{ 'service-slug': string }>;
}): Promise<Metadata> {
  const { 'service-slug': serviceSlug } = await params;
  const servicesResult = await getServices();
  const service =
    servicesResult.state === 'ok'
      ? servicesResult.data.find((s) => s.id === serviceSlug)
      : undefined;
  return pageMetadata({
    title: service ? `${service.name} — Fade` : 'Послуга не знайдена',
    path: `/services/${serviceSlug}`,
    noIndex: !service,
  });
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ 'service-slug': string }>;
}) {
  const { 'service-slug': serviceSlug } = await params;
  const servicesResult = await getServices();
  const service =
    servicesResult.state === 'ok'
      ? servicesResult.data.find((s) => s.id === serviceSlug)
      : undefined;

  if (!service) notFound();

  const date = kyivCalendarDate();
  const [barbersResult, slotsResult] = await Promise.all([
    getBarbersForService(service.id),
    getSlotsForService(service.id, date),
  ]);

  const faqs = buildServiceFaqs(service);
  const { reviews } = buildServiceReviews(service);
  const jsonLd = buildServiceJsonLd({ service, serviceSlug, faqs, reviews });

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Link href="/services" className="text-sm text-fg-secondary hover:text-fg">
        &larr; Всі послуги
      </Link>
      <ServiceOverview
        service={service}
        date={date}
        barbersResult={barbersResult}
        slotsResult={slotsResult}
        faqs={faqs}
        reviews={reviews}
      />
    </div>
  );
}