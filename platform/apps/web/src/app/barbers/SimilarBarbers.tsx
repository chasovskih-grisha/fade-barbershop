'use client';

import { BarberCard } from './BarberCard';
import type { Barber } from '@/lib/api/staff';

interface SimilarBarbersProps {
  current: Barber;
  candidates: Barber[];
  limit?: number;
}

/**
 * T-4860: «Схожі майстри» — коли майстер зайнятий/недоступний, показуємо
 * 2-3 схожих за спеціалізацією, ціновим рівнем і локацією, щоб не втрачати
 * клієнта у момент наміру.
 */
export function SimilarBarbers({ current, candidates, limit = 3 }: SimilarBarbersProps) {
  const currentSpecialties = new Set(current.specialties ?? []);
  const currentStudios = new Set((current.studios ?? []).map((s) => s.code));

  const scored = candidates
    .filter((b) => b.id !== current.id && b.active)
    .map((b) => {
      const overlap = (b.specialties ?? []).filter((s) => currentSpecialties.has(s)).length;
      const studioOverlap = (b.studios ?? []).some((s) => currentStudios.has(s.code)) ? 1 : 0;
      return { barber: b, score: overlap * 2 + studioOverlap };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.barber);

  if (scored.length === 0) return null;

  return (
    <section className="mt-8">
      <h2 className="mb-4 font-display text-h5 font-semibold text-fg">Схожі майстри</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {scored.map((b) => (
          <BarberCard
            key={b.id}
            id={b.id}
            slug={b.slug}
            name={b.name}
            role={b.role}
            photoUrl={b.photoUrl}
            specialties={b.specialties}
            experience={b.experience}
            portfolioThumbUrl={b.portfolioThumbUrl}
            studios={b.studios}
          />
        ))}
      </div>
    </section>
  );
}
