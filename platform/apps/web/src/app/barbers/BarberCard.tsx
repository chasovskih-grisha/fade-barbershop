import Link from 'next/link';
import { Card } from '@fade/ui';
import { factsFrom, uniqueTexts } from '@/app/components/record-facts';
import { BarberPortrait } from './BarberPortrait';
import {
  BarberPortfolioThumb,
  BarberSpecialtyChips,
  BarberStudioLinks,
  type BarberStudio,
} from './BarberCardDetails';

export type { BarberStudio };

// T-4851a: картка майстра каже лише те, що знає запис. Немає ні дефолтних
// спеціалізацій, ні «6+ років досвіду», ні бейджів «Вільні вікна сьогодні» /
// «Експерт Fade»: однакова обіцянка на кожній картці — не вибір. Картка з
// самим лише ім'ям — валідна картка.
//
// T-4852a продовжений: студії людини — посилання на сторінки цих студій, а не
// текст. Тому картка більше не обгорнута в одне посилання: накладка на всю
// площу веде в профіль (як у LocationCard), а студії лежать шаром вище.

interface BarberCardProps {
  id: string;
  slug: string;
  name: string;
  role?: string | null | undefined;
  photoUrl?: string | null | undefined;
  specialties?: string[] | null | undefined;
  experience?: string | null | undefined;
  portfolioThumbUrl?: string | null | undefined;
  /** Студії людини (T-4852a). Одна студія — заголовок групи вже її називає. */
  studios?: BarberStudio[] | undefined;
  /** Кількість вільних слотів сьогодні (T-4860). Якщо >0 — бейдж «Вільно сьогодні». */
  availableToday?: number | undefined;
}

export function BarberCard({
  id: _id,
  slug,
  name,
  role,
  photoUrl,
  specialties,
  experience,
  portfolioThumbUrl,
  studios,
  availableToday,
}: BarberCardProps) {
  const facts = factsFrom(role, experience);
  const chips = uniqueTexts(specialties ?? []);
  // T-4859: доступна назва — ім'я людини, а рядок підвалу стає описом
  // посилання, тож екранний читач чує, куди картка веде.
  const footerId = `barber-card-profile-${slug}`;

  return (
    <fade-card-premium className="group relative flex flex-col h-full overflow-hidden transition-colors hover:border-accent bg-surface">
      <Link
        href={`/barbers/${slug}`}
        aria-label={name}
        aria-describedby={footerId}
        className="absolute inset-0 z-10 rounded-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
      />

      <BarberPortrait name={name} photoUrl={photoUrl} />

      <div className="p-7 flex flex-col flex-1 justify-between gap-6">
        <div className="space-y-3">
          <h2 className="font-display text-h4 font-bold text-fg group-hover:text-accent transition-colors">
            {name}
          </h2>

          {availableToday != null && availableToday > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-2 py-0.5 text-xs font-medium text-accent">
              {availableToday} вільно сьогодні
            </span>
          )}

          {facts.length > 0 && (
            <p className="text-body font-medium text-fg-secondary">{facts.join(' • ')}</p>
          )}

          <BarberStudioLinks studios={studios ?? []} />
          <BarberSpecialtyChips chips={chips} />
          {portfolioThumbUrl && <BarberPortfolioThumb url={portfolioThumbUrl} name={name} />}
        </div>

        {/* T-4859: картка веде в одне місце, тож і підпис один — профіль. */}
        <div id={footerId} className="pt-4 border-t border-line text-body">
          <span className="text-accent font-semibold group-hover:translate-x-1.5 transition-transform">
            Профіль майстра &rarr;
          </span>
        </div>
      </div>
    </fade-card-premium>
  );
}
