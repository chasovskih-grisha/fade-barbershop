'use client';

// «Хто виконує» (T-4526a): матриця T-4521 у режимі читання. Порожній набір
// рядків означає «усі барбери локації» — саме так матриця зберігає дефолт.
export type ServicePerformers = { locationId: string; barberIds: string[] | null };

type Assignment = { barberId: string; active: boolean };

export async function loadPerformers(
  serviceId: string,
  locationIds: string[]
): Promise<ServicePerformers[]> {
  return Promise.all(
    locationIds.map(async (locationId) => {
      const url = `/admin/barber-service/locations/${locationId}/services/${serviceId}/barbers`;
      const response = await fetch(url, { credentials: 'include' });
      if (!response.ok) return { locationId, barberIds: null };
      const data = (await response.json()) as { barbers: Assignment[] };
      const active = data.barbers.filter((item) => item.active).map((item) => item.barberId);
      return { locationId, barberIds: active.length > 0 ? active : null };
    })
  );
}

export async function loadBarberNames(): Promise<Record<string, string>> {
  const response = await fetch('/admin/barbers', { credentials: 'include' });
  if (!response.ok) return {};
  const barbers = (await response.json()) as { id: string; name: string | null }[];
  return Object.fromEntries(barbers.map((barber) => [barber.id, barber.name ?? 'Без імені']));
}
