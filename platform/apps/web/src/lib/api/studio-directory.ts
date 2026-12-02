// Довідник по студіях (T-4852a): GET /booking/barbers/:locationId приймає саме
// locationId, тож сторінка питає кожну активну студію, а не першу. Людина з
// двома призначеннями — одна картка, яка називає обидві студії; порожня студія
// не дає блоку; збій однієї студії не зникає всіх інших (T-4860).
// Профіль (T-4861a) шукає людину тим самим обходом, тому він знаходить майстра
// будь-якої студії, а не лише першої, і віддає призначення з кодом локації.

import { loadList } from './http';
import { empty, failed, notFound, ok, type LoadableItem, type LoadableList } from './loadable';
import { getLocations } from './locations';
import { listedBarbers, mapBarber } from './barber-visibility';
import type { Barber, BarberDto } from './staff';

/** Один блок довідника — студія та її люди (T-4852a). */
export interface StudioRoster {
  code: string;
  name: string;
  city: string | null;
  barbers: Barber[];
  /** Повідомлення про помилку цієї студії, якщо запит провалився. Інші студії при цьому не зникають. */
  error?: string | null;
}

async function loadStudios(keepInactive: boolean): Promise<LoadableList<StudioRoster>> {
  const locations = await getLocations();
  if (locations.state === 'error') return failed(locations.message);
  if (locations.state !== 'ok') return empty();

  const replies = await Promise.all(
    locations.data.map((location) =>
      loadList<BarberDto>(`/booking/barbers/${encodeURIComponent(location.id)}`)
    )
  );

  const studiosOf = new Map<string, StudioRoster[]>();
  const rostered = locations.data.map((location, index) => {
    const reply = replies[index] as LoadableList<BarberDto>;
    const failed = reply.state === 'error';
    // TypeScript narrowing after checking state
    const people = reply && reply.state === 'ok'
      ? reply.data.filter((dto) => !dto.any && dto.id).map(mapBarber)
      : [];
    const barbers = keepInactive ? people : listedBarbers(people);
    for (const barber of barbers) {
      const studio: StudioRoster = {
        code: location.code,
        name: location.name,
        city: location.addressParts?.city ?? null,
        barbers: [],
        error: failed ? (reply as { state: 'error'; message: string }).message : null,
      };
      studiosOf.set(barber.id, [...(studiosOf.get(barber.id) ?? []), studio]);
    }
    return { location, barbers, error: failed ? (reply as { state: 'error'; message: string }).message : null };
  });

  const seen = new Set<string>();
  const grouped: StudioRoster[] = rostered
    .map(({ location, barbers, error }) => {
      const fresh = barbers.filter((barber) => !seen.has(barber.id));
      for (const barber of fresh) seen.add(barber.id);
      return {
        code: location.code,
        name: location.name,
        city: location.addressParts?.city ?? null,
        barbers: fresh.map((barber) => ({
          ...barber,
          studios: (studiosOf.get(barber.id) ?? []).map(({ code, name }) => ({ code, name })),
        })),
        error,
      };
    })
    .filter((roster) => roster.barbers.length > 0 || roster.error);

  const allFailed = grouped.length > 0 && grouped.every((r) => r.error && r.barbers.length === 0);
  if (allFailed) {
    const firstError = grouped.find((r) => r.error)?.error;
    return failed(firstError ?? 'Не вдалося завантажити довідник. Спробуйте за кілька хвилин.');
  }

  return grouped.length === 0 ? empty() : ok(grouped);
}

export async function getBarbersByStudio(): Promise<LoadableList<StudioRoster>> {
  return loadStudios(false);
}

export async function getBarberAcrossStudios(slug: string): Promise<LoadableItem<Barber>> {
  const result = await loadStudios(true);
  if (result.state !== 'ok') {
    return result.state === 'error' ? failed(result.message) : notFound();
  }
  const barber = result.data
    .flatMap((roster) => roster.barbers)
    .find((person) => person.slug === slug || person.id === slug);
  return barber ? ok(barber) : notFound();
}
