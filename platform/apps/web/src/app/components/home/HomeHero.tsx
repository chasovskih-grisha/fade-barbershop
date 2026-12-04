import { Link } from '@/routing';
import { HeroAtmosphere } from './HeroAtmosphere';
import { HeroBadges } from './HeroBadges';
import { HeroMetrics } from './HeroMetrics';

export function HomeHero() {
  return (
    <section className="relative overflow-hidden rounded-[2rem] border border-line/70 bg-surface-raised px-6 py-16 shadow-[0_20px_80px_rgba(0,0,0,0.28)] md:px-14 md:py-24">
      <HeroAtmosphere />

      <div className="relative z-10 grid gap-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:items-end">
        <div className="flex max-w-3xl flex-col items-start gap-8">
          <HeroBadges />

          <div className="space-y-5">
            <p className="text-caption font-semibold uppercase tracking-[0.24em] text-fg-muted">
              Fade / Kyiv
            </p>
            <h1 className="max-w-4xl font-display text-[2.4rem] font-bold leading-[0.95] tracking-[-0.03em] text-fg sm:text-[3.4rem] md:text-[4.6rem]">
              Чоловіча стрижка
              <span className="mt-2 block text-fg-secondary">без шуму, черг і конвеєра.</span>
            </h1>
            <p className="max-w-2xl text-bodyLg leading-8 text-fg-secondary md:text-[1.15rem]">
              Приватна студія на два крісла. Точна геометрія, спокійний ритм і сервіс, який
              запамʼятовує ваш стиль — за кілька хвилин від дому.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/booking"
              className="inline-flex h-12 items-center justify-center rounded-input bg-accent px-7 text-body font-semibold text-accent-fg shadow-[0_10px_30px_rgba(0,0,0,0.2)] transition-all duration-200 hover:-translate-y-px hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
            >
              Записатися онлайн
            </Link>
            <Link
              href="/services"
              className="inline-flex h-12 items-center justify-center rounded-input border border-line-strong bg-interactive/70 px-7 text-body font-medium text-fg transition-all duration-200 hover:bg-interactive-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
            >
              Послуги та ціни
            </Link>
            <Link
              href="/locations"
              className="inline-flex h-12 items-center justify-center rounded-input px-4 text-body font-medium text-fg-secondary transition-colors hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
            >
              Студії Fade
            </Link>
          </div>

          <HeroMetrics />
        </div>

        <div className="hidden lg:block">
          <div className="ml-auto max-w-sm rounded-[1.5rem] border border-line/70 bg-surface-base/55 p-6 backdrop-blur-sm">
            <p className="text-caption font-semibold uppercase tracking-[0.2em] text-fg-muted">Атмосфера</p>
            <ul className="mt-5 space-y-4 text-body text-fg-secondary">
              <li className="border-b border-line/60 pb-4">2 крісла. Жодної черги та зайвого шуму.</li>
              <li className="border-b border-line/60 pb-4">Консультація перед стрижкою та точний фінальний штрих.</li>
              <li>Запис онлайн за хвилину, підтвердження без дзвінків.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
