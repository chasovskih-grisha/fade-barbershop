// Хаб барбера (T-4527a): чисті перетворення для шапки, графіка й матриці.
// Без fetch — дані приходять із use-barber-hub.

export type HubBarber = {
  id: string;
  name: string | null;
  phone: string;
  active: boolean;
  selfSchedule: boolean;
  photo: { url: string; alt: string } | null;
};

export type HubLocation = { id: string; name: string };

export type ScheduleWindow = { dayOfWeek: number; start: string; end: string };

const DAYS: Record<number, string> = {
  0: 'Неділя',
  1: 'Понеділок',
  2: 'Вівторок',
  3: 'Середа',
  4: 'Четвер’яте',
  5: 'П’ятниця',
  6: 'Субота',
};

/** Вікна графіка, згруповані за днем; порожній день не показується. */
export function scheduleLines(windows: ScheduleWindow[]): { day: string; hours: string }[] {
  return [1, 2, 3, 4, 5, 6, 0]
    .map((dayOfWeek) => {
      const hours = windows
        .filter((window) => window.dayOfWeek === dayOfWeek && window.start && window.end)
        .map((window) => `${window.start}–${window.end}`)
        .join(', ');
      return { day: DAYS[dayOfWeek] ?? '', hours };
    })
    .filter((line) => line.hours);
}

/** Назви послуг барбера; порожній сет рядків означає «усі послуги локації». */
export function assignedServiceNames(
  services: { id: string; name: string }[],
  assigned: Set<string>
): string[] {
  const picked = assigned.size ? services.filter((service) => assigned.has(service.id)) : services;
  return picked.map((service) => service.name);
}

/** Хто перед нами: ім'я з телефоном як запасний варіант для шапки. */
export function barberTitle(barber: HubBarber): string {
  return barber.name ?? barber.phone;
}

/** Статус барбера одним словом для шапки (ADR 0056: пауза — не статус). */
export function barberStatusLabel(active: boolean): string {
  return active ? 'Активний' : 'Деактивований';
}
