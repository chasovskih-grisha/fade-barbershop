import { apiBase } from './api-base';

export interface ServiceDto {
  id: string;
  name: string;
  price: number;
  durationMinutes: number;
  active: boolean;
}

export async function fetchServices(): Promise<ServiceDto[]> {
  const res = await fetch(`${apiBase()}/services`);
  if (!res.ok) throw new Error('Failed to fetch services');
  const json = await res.json();
  return Array.isArray(json) ? json : (json.data ?? []);
}

/** Ціна послуги для однієї студії (T-4837b): те саме джерело, що на сайті
 * (T-4837a) — `GET /public/services/active?locationId=`. Головна має власний
 * список без локації (T-4849), тож він тут не використовується. */
export interface LocationPriceDto {
  id: string;
  name: string;
  duration: number;
  price: number;
}

export async function fetchLocationPrices(locationId: string): Promise<LocationPriceDto[]> {
  const res = await fetch(
    `${apiBase()}/public/services/active?locationId=${encodeURIComponent(locationId)}`
  );
  if (!res.ok) throw new Error('Failed to fetch location prices');
  const json = await res.json();
  const list = Array.isArray(json) ? json : (json.data ?? []);
  return list
    .filter(
      (item: Partial<LocationPriceDto> | null): item is LocationPriceDto =>
        Boolean(item && typeof item.id === 'string' && item.id && typeof item.name === 'string' && item.name)
    )
    .map((item: LocationPriceDto) => ({
      id: item.id,
      name: item.name,
      duration: item.duration,
      price: item.price,
    }));
}
