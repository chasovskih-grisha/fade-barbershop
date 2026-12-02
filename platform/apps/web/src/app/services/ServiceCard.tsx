import Link from 'next/link';
import { Card } from '@fade/ui';
import type { Service } from '@/lib/api/catalog';

export function ServiceCard({ service }: { service: Service }) {
  return (
    <Card className="group relative flex flex-col justify-between overflow-hidden p-8 transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl hover:border-accent/30 border-line-strong/60 bg-surface">
      {/* Gold ambient glow on hover */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-accent-blue/10 blur-3xl transition-all duration-700 group-hover:bg-accent-blue/20" />

      <div className="relative z-10 flex flex-col gap-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="text-caption font-bold uppercase tracking-wider text-accent-blue">
              ✦ Фірмовий ритуал
            </span>
            <h2 className="mt-1 font-display text-h3 font-bold text-fg transition-colors group-hover:text-accent">
              {service.name}
            </h2>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-pill border border-line-strong bg-surface-sunken px-3.5 py-1.5 text-caption font-semibold text-fg shadow-sm">
            ⏱ {service.duration} хв
          </span>
        </div>

        {service.description && (
          <p className="text-body leading-relaxed text-fg-secondary">{service.description}</p>
        )}

        {/* Included features */}
        <div className="rounded-[var(--radius-card)] border border-line bg-surface-sunken/80 p-4 text-caption text-fg-secondary backdrop-blur-sm">
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-fg">
            У вартість сеансу входять:
          </div>
          <div className="grid grid-cols-2 gap-1.5 font-medium text-fg-muted">
            <span>• Консультація стиліста</span>
            <span>• Миття та масаж голови</span>
            <span>• Гарячий компрес</span>
            <span>• Преміум стайлінг</span>
          </div>
        </div>

        {/* Price + badge */}
        <div className="flex items-baseline justify-between border-t border-line pt-4">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-[2rem] font-bold leading-none text-fg">
              {service.price} ₴
            </span>
            <span className="text-caption font-semibold uppercase text-fg-muted">
              фіксована ціна
            </span>
          </div>
          <span className="rounded-pill border border-accent-blue/30 bg-accent-blue/15 px-3.5 py-1 text-caption font-semibold text-accent-blue shadow-sm">
            Запис за 60с
          </span>
        </div>
      </div>

      {/* Action buttons */}
      <div className="relative z-10 mt-8 flex items-center gap-3 border-t border-line pt-5">
        <Link
          href="/booking"
          className="flex h-12 flex-1 items-center justify-center rounded-input bg-accent px-5 text-body font-semibold text-accent-fg shadow-lg transition-all hover:opacity-95 hover:scale-[1.01] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
        >
          Записатися
        </Link>
        <Link
          href={`/services/${service.id}`}
          className="flex h-12 items-center justify-center rounded-input border border-line-strong px-5 text-body font-medium text-fg transition-all hover:border-accent hover:bg-interactive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
        >
          Деталі
        </Link>
      </div>
    </Card>
  );
}