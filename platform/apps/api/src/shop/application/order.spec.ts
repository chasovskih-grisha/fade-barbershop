// T-274 · життєвий цикл замовлення (SHOP-023): new → paid → packing →
// shipped | ready_pickup → completed, скасування лише до відправки.
import { InvalidShopProductError } from '../domain/product';
import { ShopOrder } from '../domain/order';

const NOW = new Date('2026-11-29T10:00:00.000Z');
const LINE = {
  variantId: '1f0e0c3a-1111-4a4a-8a8a-000000000001',
  locationId: '1f0e0c3a-2222-4a4a-8a8a-000000000002',
  name: 'Pomade · 100 ml',
  sku: 'POM-100',
  quantity: 2,
  unitPrice: 74_900,
};

function order(delivery: Parameters<typeof ShopOrder.place>[0]['delivery'] = { kind: 'pickup', locationId: LINE.locationId }) {
  return ShopOrder.place({ clientId: '2a0e0c3a-3333-4a4a-8a8a-000000000003', delivery, lines: [LINE], now: NOW, deliveryCost: 5_000 });
}

describe('Shop order lifecycle (T-274)', () => {
  it('starts in new and totals the lines plus delivery', () => {
    const placed = order({ kind: 'nova_poshta', city: 'Київ', warehouse: 'Відділення 12' });
    expect(placed.status).toBe('new');
    expect(placed.propsSnapshot.total).toBe(2 * 74_900 + 5_000);
    expect(placed.stockDeductions()).toEqual([{ variantId: LINE.variantId, locationId: LINE.locationId, quantity: 2 }]);
  });

  it('walks the Nova Poshta path and requires a track number to ship', () => {
    const placed = order({ kind: 'nova_poshta', city: 'Київ', warehouse: 'Відділення 12' });
    placed.markPaid(NOW);
    placed.startPacking(NOW);
    expect(() => placed.markShipped(NOW, ' ')).toThrow(InvalidShopProductError);
    placed.markShipped(NOW, '20450000000001');
    expect(placed.status).toBe('shipped');
    expect(placed.propsSnapshot.trackNumber).toBe('20450000000001');
    placed.complete(NOW);
    expect(placed.status).toBe('completed');
  });

  it('walks the self-pickup path and refuses a shipment there', () => {
    const placed = order();
    placed.markPaid(NOW);
    placed.startPacking(NOW);
    expect(() => placed.markShipped(NOW, '20450000000001')).toThrow(/Nova Poshta/);
    placed.markReadyForPickup(NOW);
    placed.complete(NOW);
    expect(placed.status).toBe('completed');
  });

  it('cancels only before shipment and refunds once', () => {
    const placed = order();
    placed.markPaid(NOW);
    placed.startPacking(NOW);
    placed.cancel(NOW);
    expect(placed.status).toBe('cancelled');
    placed.markRefunded(NOW);
    expect(placed.status).toBe('refunded');

    const shipped = order({ kind: 'nova_poshta', city: 'Київ', warehouse: 'Відділення 12' });
    shipped.markPaid(NOW);
    shipped.startPacking(NOW);
    shipped.markShipped(NOW, '20450000000001');
    expect(() => shipped.cancel(NOW)).toThrow(InvalidShopProductError);
  });

  it('rejects an empty order and an out-of-order transition', () => {
    expect(() =>
      ShopOrder.place({ clientId: 'x', delivery: { kind: 'pickup', locationId: LINE.locationId }, lines: [], now: NOW })
    ).toThrow(/at least one line/);
    expect(() => order().startPacking(NOW)).toThrow(/cannot move from new to packing/);
  });
});
