import type { AvailableSlotDto } from '../types';

/** Унікальні старти всіх днів, відсортовані — рядки сітки (HH:mm порівнюються лексично). */
export function gridTimes(byDate: Record<string, AvailableSlotDto[]>): string[] {
  const times = new Set<string>();
  for (const slots of Object.values(byDate)) {
    for (const slot of slots) times.add(slot.start);
  }
  return [...times].sort();
}

export function slotAt(
  slots: AvailableSlotDto[] | undefined,
  start: string
): AvailableSlotDto | undefined {
  return slots?.find((slot) => slot.start === start);
}

export const shortDate = (date: string): string => `${date.slice(8)}.${date.slice(5, 7)}`;

export const refreshedTime = (updatedAt: number | null | undefined): string | null =>
  typeof updatedAt === 'number'
    ? new Date(updatedAt).toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' })
    : null;

export function freeSlotCount(byDate: Record<string, AvailableSlotDto[]>): number {
  return Object.values(byDate)
    .flat()
    .filter((slot) => slot.barbers.length > 0).length;
}
