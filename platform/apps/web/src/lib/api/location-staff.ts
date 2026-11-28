import { loadList } from './http';
import { empty, failed, ok, type LoadableList } from './loadable';
import { mapBarber } from './barber-visibility';
import type { Barber, BarberDto } from './staff';

// T-4836a: майстри однієї студії. Запит іде з її `locationId`, а не з першої
// активної локації, тож на сторінці студії немає людей з іншої адреси.
export async function getBarbersForLocation(locationId: string): Promise<LoadableList<Barber>> {
  const result = await loadList<BarberDto>(`/booking/barbers/${encodeURIComponent(locationId)}`);
  if (result.state === 'empty') return empty();
  if (result.state !== 'ok') return failed('Майстри недоступні. Спробуйте за кілька хвилин.');

  const barbers = result.data.filter((barber) => !barber.any && barber.id).map(mapBarber);

  return barbers.length === 0 ? empty() : ok(barbers);
}
