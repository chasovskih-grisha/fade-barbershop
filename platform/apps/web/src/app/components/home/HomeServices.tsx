import { Link } from '@/routing';
import { ServiceHighlightCard } from './ServiceHighlightCard';
import { SERVICE_HIGHLIGHTS } from './home-services-data';

export function HomeServices() {
  return (
    <section className="flex flex-col gap-8 py-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-3">
          <p className="text-caption font-semibold uppercase tracking-[0.2em] text-fg-muted">Послуги</p>
          <h2 className="font-display text-h3 font-semibold tracking-[-0.02em] text-fg sm:text-h2">
            Базові ритуали з прозорою ціною.
          </h2>
          <p className="text-bodyLg leading-8 text-fg-secondary">
            Кожен візит починається з консультації та закінчується чистою, впевненою формою.
          </p>
        </div>
        <Link
          href="/services"
          className="inline-flex items-center gap-2 rounded-input px-1 py-2 text-body font-medium text-fg-secondary transition-colors hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
        >
          Усі послуги <span aria-hidden="true">→</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {SERVICE_HIGHLIGHTS.map((service) => (
          <ServiceHighlightCard key={service.title} service={service} />
        ))}
      </div>
    </section>
  );
}
