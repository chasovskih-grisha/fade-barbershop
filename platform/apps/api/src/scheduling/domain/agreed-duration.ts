/**
 * Agreed duration resolution for a booking.
 *
 * A booked visit keeps the length it was given at booking time (T-4618, ADR 0006
 * for time). The catalog duration is only a fallback for callers that have not
 * yet snapshotted one. Slot generation and `end` computation must trust the
 * stored agreed duration, never the live catalog value.
 */
export function resolveAgreedDuration(agreedDuration: number | undefined, fallbackDuration: number): number {
  return agreedDuration ?? fallbackDuration;
}

