export interface Barber {
  id: string;
  slug: string;
  name: string;
  role?: string | null;
  photoUrl?: string | null;
  specialties?: string[] | null;
  experience?: string | null;
  portfolioThumbUrl?: string | null;
  /** Студії людини (T-4852a): код і назва локації, де вона працює. */
  studios?: { code: string; name: string }[] | null;
}

/** `'all'` або рядок спеціалізації. Ранг («топ») більше не категорія (T-4853a). */
export type BarberFilter = string;

export const ALL_SPECIALTIES = 'all';

/** Питання з адреси (`?filter=Борода`) приймається як непорожній рядок. */
export const isBarberFilter = (value: unknown): value is BarberFilter =>
  typeof value === 'string' && value.trim().length > 0;

/** «Усі» плюс різні спеціалізації завантажених майстрів (T-4853a). */
export function specialtyOptions(barbers: Barber[]): string[] {
  const seen = new Set<string>();
  for (const barber of barbers) {
    for (const specialty of barber.specialties ?? []) {
      const label = specialty.trim();
      if (label) seen.add(label);
    }
  }
  return [ALL_SPECIALTIES, ...[...seen].sort((left, right) => left.localeCompare(right))];
}

// Студія звужує довідник до одного заголовка; «all» лишає всю мережу.
// Фільтр не змінює дані — він лише вибирає, які групи показувати.
export function filterStudiosByCode<T extends { code: string }>(studios: T[], code: string): T[] {
  return code === 'all' ? studios : studios.filter((studio) => studio.code === code);
}

// T-4857a: пошук звужує картки за ім'ям майстра без урахування регістру, а
// чип — за точною спеціалізацією; порожній запит (самі пробіли) не звужує.
export function filterBarbers(
  barbers: Barber[],
  activeFilter: BarberFilter,
  searchQuery: string
): Barber[] {
  const needle = searchQuery.trim().toLowerCase();
  const specialty = activeFilter.trim().toLowerCase();
  return barbers.filter(
    (barber) =>
      (!needle || barber.name.toLowerCase().includes(needle)) &&
      (specialty === ALL_SPECIALTIES ||
        (barber.specialties ?? []).some((value) => value.trim().toLowerCase() === specialty))
  );
}
