import { LoyaltyProgram, PointsEarned, PointsRedeemed, BalanceUpdated } from './loyalty-domain';
import { LoyaltyConfig } from './loyalty-domain';

describe('Loyalty Program Aggregate', () => {
  const sampleConfig: LoyaltyConfig = {
    id: 'program-1',
    name: 'Basic Loyalty',
    accrualScheme: 'points_per_uah',
    pointsPerUah: 10,
    cashbackPercent: 5,
    minimumThreshold: { minAmountUah: 50, perVisit: true },
    expiration: { enabled: true, defaultDays: 365, maxDays: 730 },
    stackingPriority: 1,
    active: true,
    earnRules: [],
    spendRules: [],
  };

  let program: LoyaltyProgram;

  beforeEach(() => {
    program = LoyaltyProgram.create(sampleConfig);
  });

  describe('earnPoints', () => {
    it('should earn points with points_per_uah scheme', () => {
      program.earnPoints('client-1', 100, 'program-1');

      const events = program.pullEvents();
      // PointsEarned + BalanceUpdated = 2 events (Earned first, then Updated)
      expect(events.length).toBe(2);
      expect(events[0]).toBeInstanceOf(PointsEarned);
      expect((events[0] as PointsEarned).payload.clientId).toBe('client-1');
      expect((events[0] as PointsEarned).payload.programId).toBe('program-1');
      expect((events[0] as PointsEarned).payload.amount).toBe('10');
      expect(events[1]).toBeInstanceOf(BalanceUpdated);
      expect((events[1] as BalanceUpdated).payload.clientId).toBe('client-1');
      expect((events[1] as BalanceUpdated).payload.newBalance).toBe(10);
      expect((events[1] as BalanceUpdated).payload.oldBalance).toBe(0);
    });

    it('should earn points with cashback_percent scheme', () => {
      const cashbackProgram = LoyaltyProgram.create({
        ...sampleConfig,
        accrualScheme: 'cashback_percent',
        pointsPerUah: 0,
        cashbackPercent: 5,
      });

      cashbackProgram.earnPoints('client-1', 200, 'program-1');

      const events = cashbackProgram.pullEvents();
      expect(events.length).toBe(2);
    });

    it('should earn points with hybrid scheme', () => {
      const hybridProgram = LoyaltyProgram.create({
        ...sampleConfig,
        accrualScheme: 'hybrid',
        pointsPerUah: 10,
        cashbackPercent: 5,
      });

      hybridProgram.earnPoints('client-1', 200, 'program-1');

      const events = hybridProgram.pullEvents();
      expect(events.length).toBe(2); // PointsEarned + BalanceUpdated
    });
  });

  describe('redeemPoints', () => {
    it('should redeem points successfully', () => {
      // First earn points
      program.earnPoints('client-1', 500, 'program-1'); // 50 points

      const success = program.redeemPoints('client-1', 'program-1', 10, 'points');

      expect(success).toBe(true);
      expect(program.balance.points).toBe(40); // 50 - 10 = 40
      expect(program.balance.lastRedeemedAt).not.toBeNull();

      const events = program.pullEvents();
      // After earn: 2 events (PointsEarned + BalanceUpdated)
      // After redeem: 2 more events (PointsRedeemed + BalanceUpdated)
      // Total: 4 events
      expect(events.length).toBe(4);
      // Find PointsRedeemed event
      const redeemedEvent = events.find((e) => e instanceof PointsRedeemed);
      expect(redeemedEvent).toBeDefined();
      expect((redeemedEvent as PointsRedeemed).payload.clientId).toBe('client-1');
      expect((redeemedEvent as PointsRedeemed).payload.amount).toBe('10');
      expect((redeemedEvent as PointsRedeemed).payload.redemptionType).toBe('points');
      // Find BalanceUpdated event (the last one)
      const balanceUpdatedEvent = events.find((e) => e instanceof BalanceUpdated);
      expect(balanceUpdatedEvent).toBeDefined();
      expect((balanceUpdatedEvent as BalanceUpdated).payload.newBalance).toBe(50); // 40 + 10
      expect((balanceUpdatedEvent as BalanceUpdated).payload.oldBalance).toBe(40);
    });

    it('should fail when not enough points', () => {
      const success = program.redeemPoints('client-1', 'program-1', 100, 'points');

      expect(success).toBe(false);
      expect(program.balance.points).toBe(50); // unchanged
    });

    it('should redeem cashback successfully', () => {
      const cashbackProgram = LoyaltyProgram.create({
        ...sampleConfig,
        accrualScheme: 'cashback_percent',
        pointsPerUah: 0,
        cashbackPercent: 10,
      });

      cashbackProgram.earnPoints('client-1', 100, 'program-1'); // 10% cashback

      const success = cashbackProgram.redeemPoints('client-1', 'program-1', 5, 'cashback');

      expect(success).toBe(true);
      expect(cashbackProgram.balance.cashbackPercent).toBe(5); // 10 - 5 = 5

      const events = cashbackProgram.pullEvents();
      // Only 1 earn, no redeem chain complication
      expect(events.length).toBe(2); // PointsEarned + BalanceUpdated
    });
  });

  describe('events payload', () => {
    it('should create PointsEarned with correct payload', () => {
      program.earnPoints('client-1', 100, 'program-1');
      const events = program.pullEvents();
      const earned = events[0] as PointsEarned;

      expect(earned.type).toBe('loyalty.points.earned');
      expect(earned.payload.clientId).toBe('client-1');
      expect(earned.payload.programId).toBe('program-1');
      expect(earned.payload.amount).toBe('10');
    });

    it('should create PointsRedeemed with correct payload', () => {
      // Earn first, then redeem
      program.earnPoints('client-1', 100, 'program-1');
      program.redeemPoints('client-1', 'program-1', 10, 'points');

      const events = program.pullEvents();
      // Find PointsRedeemed event (should exist in the 4 events)
      const redeemedEvent = events.find((e) => e instanceof PointsRedeemed);

      expect(redeemedEvent).toBeDefined();
      expect((redeemedEvent as PointsRedeemed).type).toBe('loyalty.points.redeemed');
      expect((redeemedEvent as PointsRedeemed).payload.clientId).toBe('client-1');
      expect((redeemedEvent as PointsRedeemed).payload.programId).toBe('program-1');
      expect((redeemedEvent as PointsRedeemed).payload.amount).toBe('10');
      expect((redeemedEvent as PointsRedeemed).payload.redemptionType).toBe('points');
    });
  });
});