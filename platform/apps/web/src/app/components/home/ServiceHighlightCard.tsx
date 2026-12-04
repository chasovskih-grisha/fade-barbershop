import { Link } from '@/routing';
import { Card } from '@fade/ui';
import type { ServiceHighlight } from './home-services-data';

export function ServiceHighlightCard({ service }: { service: ServiceHighlight }) {
  const featured = Boolean(service.featured);
  return (
    <Card
      className={
        featured
          ? 'relative flex flex-col justify-between border-accent-blue/40 bg-surface-raised p-7 shadow-[0_16px_40px_rgba(0,0,0,0.22)]'
          : 'flex flex-col justify-between border-line/70 bg-surface-raised/90 p-7'
      }
    >
      {featured && (
        <div className="absolute right-5 top-5 rounded-pill border border-accent-blue/30 bg-accent-blue/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-fg">
          Популярно
        </div>
      )}
      <div className="flex flex-col gap-5">
        <div className={featured ? 'pr-24' : ''}>
          <p className="text-caption font-semibold uppercase tracking-[0.16em] text-fg-muted">{service.duration}</p>
          <h3 className="mt-3 font-display text-h4 font-semibold text-fg">{service.title}</h3>
        </div>
        <p className="text-body leading-7 text-fg-secondary">{service.description}</p>
        <p className="font-display text-[2rem] font-semibold tracking-[-0.02em] text-fg">{service.price}</p>
      </div>
      <Link
        href="/booking"
        className={
          featured
            ? 'mt-8 inline-flex h-12 items-center justify-center rounded-input bg-accent px-5 text-body font-semibold text-accent-fg transition-all hover:-translate-y-px hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue'
            : 'mt-8 inline-flex h-12 items-center justify-center rounded-input border border-line-strong bg-interactive/50 px-5 text-body font-medium text-fg transition-colors hover:bg-interactive-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue'
        }
      >
        {service.cta}
      </Link>
    </Card>
  );
}
