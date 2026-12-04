import { calculateBundleTotals, catalogAddon, RITUAL_ADDON } from './service-pricing-calculations';

const services = [
  { id: 'cut', name: 'Haircut', price: 500, duration: 30 },
  { id: 'beard', name: 'Beard trim', price: 350, duration: 20 },
];

describe('calculateBundleTotals', () => {
  it('prices a beard add-on from the catalog and skips a ritual the catalog does not sell', () => {
    expect(catalogAddon(services, RITUAL_ADDON)).toBeUndefined();
    const totals = calculateBundleTotals({
      services,
      selectedIds: ['cut'],
      includeBeardCare: true,
      includeShampoo: true,
    });
    expect(totals.selectedServices.map((item) => item.id)).toEqual(['cut', 'beard']);
    expect(totals.baseTotal).toBe(850);
    expect(totals.finalTotal).toBe(748);
  });
});
