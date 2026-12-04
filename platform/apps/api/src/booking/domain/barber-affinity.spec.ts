import { blendWithHistory, preferredBarber, CompletedVisit } from './barber-affinity';

const visit = (barberId: string, day: number, rating?: number): CompletedVisit => ({
  barberId,
  serviceId: 'haircut',
  completedAt: new Date(2026, 0, day),
  rating,
});

describe('BarberAffinity (T-5211)', () => {
  it('returns no preference when the client has no completed visits', () => {
    expect(preferredBarber([])).toBeNull();
  });

  it('does not treat a single one-off visit as a preferred barber', () => {
    expect(preferredBarber([visit('barber-a', 1, 5)])).toBeNull();
  });

  it('picks the barber with enough history and reports the last service', () => {
    const result = preferredBarber([
      visit('barber-a', 1, 5),
      { ...visit('barber-a', 5, 4), serviceId: 'beard' },
    ]);
    expect(result).not.toBeNull();
    expect(result?.barberId).toBe('barber-a');
    expect(result?.completedVisits).toBe(2);
    expect(result?.lastServiceId).toBe('beard');
  });

  it('prefers the barber of the most recent completed visit', () => {
    const result = preferredBarber([
      visit('barber-a', 1),
      visit('barber-a', 2),
      visit('barber-b', 9),
      visit('barber-b', 10),
    ]);
    expect(result?.barberId).toBe('barber-b');
  });

  it('ignores barbers below the two-visit threshold when a valid one exists', () => {
    const result = preferredBarber([
      visit('barber-a', 1),
      visit('barber-a', 2),
      visit('barber-b', 10),
    ]);
    expect(result?.barberId).toBe('barber-a');
  });

  it('blends popularity with own history and honours the exploration share', () => {
    expect(blendWithHistory(1, 0, 0.5)).toBeCloseTo(0.5);
    expect(blendWithHistory(0, 1, 0.5)).toBeCloseTo(0.5);
    expect(blendWithHistory(1, 1, 0.5)).toBeCloseTo(1);
    expect(blendWithHistory(1, 0, 0)).toBeCloseTo(1);
  });
});
