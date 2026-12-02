import { loadList } from './http';
import { empty, failed, ok, type LoadableList } from './loadable';

// T-4837a: ціни однієї студії. ADR 0006 робить ціну властивістю студії, тож
// запит іде з її `locationId`; каталожний `getServices` вибирає першу активну
// локацію і для цього регіону не годиться.

export interface LocationPrice {
  id: string;
  name: string;
  duration: number;
  price: number;
}

/** Те, що віддає GET /public/services/active?locationId=… — лише з ціною. */
interface ServicePriceDto {
  id: string;
  name: string;
  duration: number;
  price: number;
}

export async function getPricesForLocation(
  locationId: string
): Promise<LoadableList<LocationPrice>> {
  const result = await loadList<ServicePriceDto>(
    `/public/services/active?locationId=${encodeURIComponent(locationId)}`
  );
  if (result.state === 'empty') return empty();
  if (result.state !== 'ok') return failed('Ціни недоступні. Спробуйте за кілька хвилин.');

  const prices = result.data
    .filter((item) => item.id && item.name)
    .map((item) => ({
      id: item.id,
      name: item.name,
      duration: item.duration,
      price: item.price,
    }));

  return prices.length === 0 ? empty() : ok(prices);
}
