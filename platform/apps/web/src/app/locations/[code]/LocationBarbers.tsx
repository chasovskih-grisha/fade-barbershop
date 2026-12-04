import { Link } from '@/routing';
import { Card } from '@fade/ui';
import { getBarbersForLocation } from '@/lib/api/location-staff';
import { BarberPortrait } from '@/app/barbers/BarberPortrait';

// T-4836a: регіон майстрів у слоті, який T-4831 лишив між контактами й
// «як дійти». Порожній список не показує заголовка — сторінка не обіцяє те,
// чого API не віддав.
export async function LocationBarbers({
  locationId,
  studioCode,
}: {
  locationId: string;
  /** Код студії для посилання на відфільтрований довідник (T-4857a). */
  studioCode?: string | undefined;
}) {
  const result = await getBarbersForLocation(locationId);
  if (result.state === 'error') {
    return (
      <section data-section="barbers-unavailable" className="flex flex-col gap-2">
        <h2 className="font-display text-h3">Майстри</h2>
        <p className="text-body text-fg-secondary">
          Не вдалося завантажити майстрів студії. Спробуйте оновити сторінку.
        </p>
      </section>
    );
  }
  if (result.state !== 'ok' || result.data.length === 0) return null;

  return (
    <section data-section="barbers" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-h3">Майстри</h2>
        {studioCode ? (
          <Link
            href={`/barbers?studio=${encodeURIComponent(studioCode)}`}
            className="text-body-s underline decoration-fg-secondary underline-offset-4 hover:decoration-fg"
          >
            Усі майстри студії
          </Link>
        ) : null}
      </div>
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {result.data.map((barber) => (
          <li key={barber.id}>
            <Link
              href={`/barbers/${barber.slug}`}
              className="group block h-full"
            >
              <Card className="flex h-full flex-col overflow-hidden border-line bg-surface transition-colors group-hover:border-accent">
                <BarberPortrait
                  name={barber.name}
                  photoUrl={barber.photoUrl}
                  sizes="(max-width: 768px) 50vw, 320px"
                />
                <p className="p-4 font-display text-h4 text-fg">{barber.name}</p>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
