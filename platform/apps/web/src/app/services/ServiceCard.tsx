import { Link } from '@/routing';
import { Card } from '@fade/ui';
import type { Service } from '@/lib/api/catalog';

export function ServiceCard({ service }: { service: Service }) {
  return (
    <Card className="group flex flex-col justify-between border-line/70 bg-surface-raised/90 p-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong">
      <div className="flex flex-col gap-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-caption font-semibold uppercase tracking-[0.16em] text-fg-muted">Fade service</p>
            <h2 className="font-display text-h4 font-semibold text-fg">{service.name}</h2>
          </div>
          <span className="inline-flex shrink-0 items-center rounded-pill border border-line/80 bg-surface-base/70 px-3 py-1 text-caption font-medium text-fg-secondary">
            {service.duration} хв
          </span>
        </div>

        {service.description && <p className="text-body leading-7 text-fg-secondary">{service.description}</p>}

        <div className="flex items-end justify-between gap-4 border-t border-line/70 pt-5">
          <div>
            <p className="text-caption uppercase tracking-[0.14em] text-fg-muted">Ціна</p>
            <p className="mt-1 font-display text-[2rem] font-semibold tracking-[-0.02em] text-fg">{service.price} ₴</p>
          </div>
          <span className="text-caption text-fg-muted">Фіксована вартість</span>
        </div>
      </div>

      <div className="mt-7 flex items-center gap-3">
        <Link
          href="/booking"
          className="inline-flex h-11 flex-1 items-center justify-center rounded-input bg-accent px-5 text-sm font-semibold text-accent-fg transition-all hover:-translate-y-px hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
        >
          Записатися
        </Link>
        <Link
          href={`/services/${service.id}`}
          className="inline-flex h-11 items-center justify-center rounded-input border border-line-strong bg-interactive/40 px-5 text-sm font-medium text-fg transition-colors hover:bg-interactive-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
        >
          Деталі
        </Link>
      </div>
    </Card>
  );
}
