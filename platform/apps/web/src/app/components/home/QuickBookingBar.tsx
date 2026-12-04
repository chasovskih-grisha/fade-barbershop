import { Link } from '@/routing';
import { Card } from '@fade/ui';

const quickLinks = [
  { href: '/booking?service=haircut', label: 'Стрижка', meta: 'від 600 ₴' },
  { href: '/booking?service=beard', label: 'Борода', meta: '30 хв' },
  { href: '/booking?service=complex', label: 'Комплекс', meta: 'стрижка + борода' },
];

export function QuickBookingBar() {
  return (
    <Card className="relative z-10 mx-0 -mt-6 border-line/80 bg-surface-raised/96 p-6 shadow-[0_18px_50px_rgba(0,0,0,0.22)] backdrop-blur md:-mt-10 md:p-8 lg:mx-10">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl space-y-3">
          <p className="text-caption font-semibold uppercase tracking-[0.2em] text-fg-muted">Швидкий запис</p>
          <h2 className="font-display text-h3 font-semibold tracking-[-0.02em] text-fg md:text-h2">
            Оберіть формат візиту — далі підберемо час.
          </h2>
          <p className="text-body text-fg-secondary">
            Вхід за номером телефону, без паролів. Перший візит — зі знижкою 100 ₴.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {quickLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex min-h-11 items-center gap-2 rounded-input border border-line-strong/80 bg-interactive/50 px-4 py-2 text-sm font-medium text-fg transition-colors hover:bg-interactive-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
            >
              <span>{item.label}</span>
              <span className="text-fg-muted">{item.meta}</span>
            </Link>
          ))}
          <Link
            href="/booking"
            className="inline-flex min-h-11 items-center justify-center rounded-input bg-accent px-5 py-2 text-sm font-semibold text-accent-fg transition-all hover:-translate-y-px hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
          >
            Обрати час
          </Link>
        </div>
      </div>
    </Card>
  );
}
