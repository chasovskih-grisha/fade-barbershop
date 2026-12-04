import { Link } from '@/routing';
import { FAQ_ITEMS } from './home-faq-data';

export function HomeFAQ() {
  return (
    <section className="flex flex-col gap-8 py-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-3">
          <p className="text-caption font-semibold uppercase tracking-[0.2em] text-fg-muted">FAQ</p>
          <h2 className="font-display text-h3 font-semibold tracking-[-0.02em] text-fg sm:text-h2">Питання перед візитом</h2>
          <p className="text-bodyLg leading-8 text-fg-secondary">Коротко про запис, сервіс і те, як проходить візит у Fade.</p>
        </div>
        <Link href="/support" className="inline-flex rounded-input px-1 py-2 text-body font-medium text-fg-secondary transition-colors hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue">
          Підтримка
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {FAQ_ITEMS.slice(0, 6).map((item) => (
          <article key={item.q} className="rounded-card border border-line/70 bg-surface-raised/70 p-6">
            <h3 className="text-bodyLg font-semibold text-fg">{item.q}</h3>
            <p className="mt-3 text-body leading-7 text-fg-secondary">{item.a}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
