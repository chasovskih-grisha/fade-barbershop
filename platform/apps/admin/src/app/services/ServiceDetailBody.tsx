'use client';

// Успішний стан картки послуги (T-4526a): шапка, тривалості, матриця цін,
// «хто виконує». Стани loading/error/not-found лишаються в ServiceDetail.
import type { ReactNode } from 'react';
import Link from 'next/link';
import { Badge } from '@fade/ui';
import PageHeader from '../components/PageHeader';
import { ServiceDurations } from './ServiceDurations';
import { ServicePerformersBlock } from './ServicePerformersBlock';
import { ServicePriceMatrix } from './ServicePriceMatrix';
import type { CatalogService, ServiceLocation } from './service-types';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-card border border-line bg-surface-raised p-4">
      <h2 className="mb-3 font-display text-h4">{title}</h2>
      {children}
    </section>
  );
}

export function ServiceDetailBody({
  service,
  locations,
}: {
  service: CatalogService;
  locations: ServiceLocation[];
}) {
  return (
    <main className="flex flex-col gap-4">
      <PageHeader
        title={service.name}
        subtitle={service.category ?? 'Без категорії'}
        actions={
          <>
            <Badge tone={service.active ? 'success' : 'neutral'}>
              {service.active ? 'Активна' : 'Неактивна'}
            </Badge>
            <Link
              href="/services"
              className="rounded-input border border-line px-3 py-1.5 text-body text-fg-secondary hover:bg-surface-sunken focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
            >
              Редагувати
            </Link>
          </>
        }
      />
      {service.description && <p className="text-body text-fg-muted">{service.description}</p>}
      <Section title="Тривалості">
        <ServiceDurations duration={service.duration} parallelDuration={service.parallelDuration} />
      </Section>
      <Section title="Ціни за локаціями">
        <ServicePriceMatrix service={service} locations={locations} />
      </Section>
      <Section title="Хто виконує">
        <ServicePerformersBlock serviceId={service.id} locations={locations} />
      </Section>
    </main>
  );
}
