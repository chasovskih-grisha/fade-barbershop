import { BarberCard } from './BarberCard';
import type { Barber } from './barbers-filter';

export function BarberStudioSection({
  code,
  name,
  city,
  barbers,
}: {
  code: string;
  name: string;
  city?: string | null | undefined;
  barbers: Barber[];
}) {
  return (
    <section aria-labelledby={`studio-${code}`} className="flex flex-col gap-8">
      <h2 id={`studio-${code}`} className="font-display text-h3 font-bold text-fg">
        {name}
        {city ? <span className="ml-3 text-body font-normal text-fg-secondary"> {city}</span> : null}
      </h2>
      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {barbers.map((barber) => (
          <BarberCard
            key={barber.id}
            id={barber.id}
            slug={barber.slug}
            name={barber.name}
            role={barber.role ?? undefined}
            photoUrl={barber.photoUrl}
            specialties={barber.specialties ?? undefined}
            experience={barber.experience ?? undefined}
            portfolioThumbUrl={barber.portfolioThumbUrl ?? undefined}
            studios={barber.studios ?? undefined}
          />
        ))}
      </div>
    </section>
  );
}
