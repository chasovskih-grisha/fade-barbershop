import type { Service } from '@/lib/api/catalog';
import { calculateSetTotals } from './style-advisor-calculations';

const haircut: Service = { id: 'cut', name: 'Haircut', duration: 30, price: 500 };
const beard: Service = { id: 'beard', name: 'Beard trim', duration: 20, price: 350 };

describe('calculateSetTotals', () => {
  it('sums the catalog rows it will show', () => {
    const quote = calculateSetTotals([haircut, beard], true, 'fade');
    expect(quote.lines.map((line) => line.price)).toEqual([500, 350]);
    expect(quote.totalPrice).toBe(850);
    expect(quote.totalDuration).toBe(50);
  });

  it('does not invent a beard price when the catalog has none', () => {
    const quote = calculateSetTotals([haircut], true, 'fade');
    expect(quote.lines).toEqual([haircut]);
    expect(quote.totalPrice).toBe(500);
  });
});
