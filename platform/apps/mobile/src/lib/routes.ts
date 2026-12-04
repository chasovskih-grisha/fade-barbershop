// T-4867: маршрути майстрів і передача бабера в наявний флоу запису —
// в одному місці, щоб екран і тест не тримали власних копій рядків.

export function homeHref(): string {
  return '/';
}

/** The directory, optionally already narrowed to one studio. */
export function barbersHref(params: { studio?: string } = {}): string {
  return params.studio
    ? `/(client)/barbers?studio=${encodeURIComponent(params.studio)}`
    : '/(client)/barbers';
}

export function barberHref(id: string): string {
  return `/(client)/barbers/${encodeURIComponent(id)}`;
}

/** `from=barbers` lets the studio screen offer a real way back to the directory. */
export function locationHref(code: string, from?: 'barbers'): string {
  const base = `/(client)/locations/${encodeURIComponent(code)}`;
  return from ? `${base}?from=${from}` : base;
}

export function bookingHref(barberId: string) {
  return { pathname: '/(client)/booking' as const, params: { barberId } };
}

export function bookingAtStudioHref(locationCode: string) {
  return { pathname: '/(client)/booking' as const, params: { locationCode } };
}
