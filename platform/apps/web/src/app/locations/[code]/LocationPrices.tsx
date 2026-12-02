import { getPricesForLocation } from '@/lib/api/location-prices';

// T-4837a: регіон цін на сторінці студії. Кожен рядок — назва, тривалість і
// ціна, яку віддав API саме для цього `locationId`; жодної «мережевої» ціни й
// жодного старту запису з рядка. Порожній каталог не лишає заголовка.
export async function LocationPrices({ locationId }: { locationId: string }) {
  const result = await getPricesForLocation(locationId);
  if (result.state !== 'ok' || result.data.length === 0) return null;

  return (
    <section data-section="prices" className="flex flex-col gap-4">
      <h2 className="font-display text-h3">Послуги та ціни</h2>
      <ul className="flex flex-col gap-2">
        {result.data.map((item) => (
          <li
            key={item.id}
            data-testid={`location-price-${item.id}`}
            className="flex items-baseline justify-between gap-4 border-b border-line pb-2 last:border-b-0 last:pb-0"
          >
            <span className="text-body text-fg">{item.name}</span>
            <span className="shrink-0 text-body text-fg-secondary">{item.duration} хв</span>
            <span className="shrink-0 text-body font-semibold text-fg">
              {item.price > 0 ? `${item.price} ₴` : 'Ціна уточнюється'}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
