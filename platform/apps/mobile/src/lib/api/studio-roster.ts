import { apiBase } from './api-base';
import { listedBarbers, type BarberDto } from './barbers';

/** Один блок довідника — студія та її люди (T-4852b). */
export interface StudioRoster {
  code: string;
  name: string;
  city: string | null;
  barbers: BarberDto[];
}

/**
 * GET /booking/roster — уся мережа одним запитом. До нього довідник робив
 * `1 + N` запитів (по одному на студію), а профіль — ще один такий самий
 * fan-out, щоб знайти одну людину.
 */
export async function fetchRoster(): Promise<StudioRoster[]> {
  const res = await fetch(`${apiBase()}/booking/roster`);
  if (!res.ok) throw new Error('Failed to fetch roster');
  const json = await res.json();
  const list = Array.isArray(json) ? json : (json.data ?? []);

  return (list as Array<{ code?: unknown; name?: unknown; city?: unknown; barbers?: unknown }>)
    .filter((studio) => typeof studio.code === 'string' && typeof studio.name === 'string')
    .map((studio) => ({
      code: studio.code as string,
      name: studio.name as string,
      city: typeof studio.city === 'string' ? studio.city : null,
      barbers: (Array.isArray(studio.barbers) ? studio.barbers : []).filter(
        (barber): barber is BarberDto =>
          !!barber && typeof barber === 'object' && !(barber as BarberDto).any
      ),
    }));
}

/**
 * Довідник групує студії так само, як сайт (T-4852a/T-4852b). Людина з двома
 * призначеннями лишається в кожній студії — це те саме, що показує екран
 * студії; попередній `seen`-фільтр ховав її з усіх, крім першої.
 */
export async function fetchBarbersByStudio(): Promise<StudioRoster[]> {
  const rosters = await fetchRoster();
  if (rosters.length === 0) throw new Error('No active studios');
  return rosters
    .map((roster) => ({ ...roster, barbers: listedBarbers(roster.barbers) }))
    .filter((roster) => roster.barbers.length > 0);
}

export interface BarberWithStudios {
  barber: BarberDto;
  studios: StudioRoster[];
}

/**
 * Профіль шукає людину по всіх студіях, як сайт (T-4861b, T-4867). Тепер це
 * один roster-запит, а не `fetchLocations` + `fetchBarbers` на кожну локацію.
 * Вимкнений майстер теж знаходиться — екран сам пояснює, чому запис
 * недоступний (T-4865b).
 */
export async function fetchBarberAcrossStudios(id: string): Promise<BarberWithStudios | null> {
  const rosters = await fetchRoster();
  const needle = id.trim().toLowerCase();
  const studios = rosters.filter((roster) =>
    roster.barbers.some((barber) => barber.id.toLowerCase() === needle)
  );
  const found = studios.flatMap((roster) => roster.barbers).find(
    (barber) => barber.id.toLowerCase() === needle
  );
  if (!found) return null;

  return {
    barber: found.locationName ? found : { ...found, locationName: studios[0]?.name },
    studios: studios.map(({ code, name, city }) => ({ code, name, city, barbers: [] })),
  };
}

/** Студії, де працює майстер (T-4861b): roster уже знає призначення. */
export async function fetchStudiosOfBarber(barberId: string): Promise<StudioRoster[]> {
  const rosters = await fetchBarbersByStudio();
  return rosters.filter((roster) => roster.barbers.some((barber) => barber.id === barberId));
}
