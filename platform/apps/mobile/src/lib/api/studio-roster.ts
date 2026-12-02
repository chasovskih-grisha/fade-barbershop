import { fetchBarbers, listedBarbers, type BarberDto } from './barbers';
import { fetchLocations } from './locations';

/** Один блок довідника — студія та її люди (T-4852b). */
export interface StudioRoster {
  code: string;
  name: string;
  city: string | null;
  barbers: BarberDto[];
}

/**
 * GET /booking/barbers/:locationId приймає саме locationId, тож довідник питає
 * кожну активну студію, а не першу. Людина з двома призначеннями — одна
 * картка в першій студії; порожня студія не дає заголовка (T-4852b).
 */
export async function fetchBarbersByStudio(): Promise<StudioRoster[]> {
  const locations = (await fetchLocations()).filter((location) => location.active);
  // T-4868: порожній список студій — збій конфігурації, а не «майстрів немає».
  if (locations.length === 0) throw new Error('No active studios');
  const replies = await Promise.all(locations.map((location) => fetchBarbers(location.id)));
  const seen = new Set<string>();

  return locations
    .map((location, index) => ({
      code: location.code,
      name: location.name,
      city: location.addressParts?.city ?? null,
      barbers: listedBarbers(replies[index] ?? []).filter((barber) => {
        if (seen.has(barber.id)) return false;
        seen.add(barber.id);
        return true;
      }),
    }))
    .filter((roster) => roster.barbers.length > 0);
}

export interface BarberWithStudios {
  barber: BarberDto;
  studios: StudioRoster[];
}

/**
 * Профіль шукає людину по всіх студіях, як сайт: перша локація не має
 * вирішувати, чи існує майстер другої (T-4861b, T-4867). Вимкнений майстер
 * теж знаходиться — екран сам пояснює, чому запис недоступний (T-4865b).
 */
export async function fetchBarberAcrossStudios(id: string): Promise<BarberWithStudios | null> {
  const locations = await fetchLocations();
  if (locations.length === 0) throw new Error('No active studios');
  const replies = await Promise.all(
    locations.map(async (location) => ({
      location,
      barbers: await fetchBarbers(location.id),
    }))
  );
  const needle = id.trim().toLowerCase();
  const found = replies.flatMap((reply) => reply.barbers).find(
    (barber) => barber.id.toLowerCase() === needle
  );
  if (!found) return null;

  const studios = replies
    .filter((reply) => reply.barbers.some((barber) => barber.id.toLowerCase() === needle))
    .map(({ location }) => ({
      code: location.code,
      name: location.name,
      city: location.addressParts?.city ?? null,
      barbers: [],
    }));

  return {
    barber: found.locationName ? found : { ...found, locationName: studios[0]?.name },
    studios,
  };
}

/**
 * Студії, де працює майстер (T-4861b): призначення вже знає довідник, тож
 * профіль фільтрує його, а не вигадує другу модель локацій.
 */
export async function fetchStudiosOfBarber(barberId: string): Promise<StudioRoster[]> {
  const rosters = await fetchBarbersByStudio();
  return rosters.filter((roster) => roster.barbers.some((barber) => barber.id === barberId));
}
