// T-4623: ризик-шейт у єдиній точці оцінки онлайн-букінгу. Окремий спек,
// бо основний spec уже вичерпав ліміт рядків гейтом max-lines.
import { EvaluateOnlineBooking } from './evaluate-online-booking';
import { FakeStore } from './evaluate-online-booking.fakes';
import type { BookingRiskSignals } from '../domain/booking-risk-score';

const NOW = new Date('2026-11-17T10:00:00Z');
const START = new Date('2026-11-18T12:00:00Z');

const cleanSignals: BookingRiskSignals = {
  ipCountryCode: 'UA',
  phoneCountryCode: 'UA',
  deviceFingerprintEntropy: 0.8,
  bookingsLast24h: 1,
  distinctPhonesPerDevice: 1,
  isVpnOrProxy: false,
  isDatacenterIp: false,
};
const riskySignals: BookingRiskSignals = {
  ...cleanSignals,
  ipCountryCode: 'RU',
  isVpnOrProxy: true,
  isDatacenterIp: true,
  bookingsLast24h: 9,
};

const evaluate = (riskConfig?: {
  highRiskThreshold: number;
  elevatedThreshold: number;
  depositPercent: number;
}) =>
  new EvaluateOnlineBooking({
    store: new FakeStore(),
    clock: { now: () => NOW },
    ...(riskConfig ? { riskConfig } : {}),
  });

describe('EvaluateOnlineBooking risk gate (T-4623)', () => {
  it('чистий запит проходить і повертає оцінку ризику', async () => {
    const result = await evaluate().execute({
      locationId: 'loc-1',
      action: 'create',
      start: START,
      riskSignals: cleanSignals,
    });
    expect(result.allowed).toBe(true);
    expect(result.risk).toMatchObject({ score: 0, tier: 'low', requiresDepositHold: false });
  });

  it('високий ризик блокує запис, поки депозит не підтверджено', async () => {
    const result = await evaluate().execute({
      locationId: 'loc-1',
      action: 'create',
      start: START,
      riskSignals: riskySignals,
    });
    expect(result.allowed).toBe(false);
    expect(result.blocks.map((block) => block.code)).toEqual(['risk_deposit_required']);
    expect(result.risk).toMatchObject({
      score: 70,
      tier: 'high',
      requiresDepositHold: true,
      depositPercent: 50,
    });
  });

  it('підтверджений депозит знімає блокування високого ризику', async () => {
    const result = await evaluate({
      highRiskThreshold: 50,
      elevatedThreshold: 20,
      depositPercent: 50,
    }).execute({
      locationId: 'loc-1',
      action: 'create',
      start: START,
      riskSignals: riskySignals,
      depositConfirmed: true,
    });
    expect(result.allowed).toBe(true);
    expect(result.risk?.tier).toBe('high');
  });

  it('ризик не застосовується до скасувань і перенесень', async () => {
    const result = await evaluate().execute({
      locationId: 'loc-1',
      action: 'cancel',
      start: START,
      riskSignals: riskySignals,
    });
    expect(result.risk).toBeUndefined();
    expect(result.blocks.map((block) => block.code)).not.toContain('risk_deposit_required');
  });
});
