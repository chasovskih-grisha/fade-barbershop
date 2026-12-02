// Loyalty Domain — Aggregate Root + Entities + Value Objects + Events
// T-2500b DDD refactor — replaced monolithic entity with focused aggregate

import { uuidv7 } from '@fade/domain-shared';
import { DomainEvent } from '../../locations/domain/location.events';
import { OutboxEvent } from '../../shared/domain/domain-event';

export type { DomainEvent } from '../../locations/domain/location.events';

export interface LoyaltyConfig {
  id: string;
  name: string;
  accrualScheme: 'points_per_uah' | 'cashback_percent' | 'hybrid';
  pointsPerUah: number;
  cashbackPercent: number;
  minimumThreshold: { minAmountUah: number; perVisit: boolean };
  expiration: { enabled: boolean; defaultDays?: number; maxDays?: number };
  stackingPriority: number;
  maxCashbackPercent?: number;
  active: boolean;
  earnRules: {
    id: string;
    ruleType: 'visit' | 'spend' | 'referral' | 'birthday' | 'review' | 'custom';
    jsonLogicExpression: string;
    multiplier: number;
    minThreshold?: number;
    maxCap?: number;
    active: boolean;
  }[];
  spendRules: {
    id: string;
    ruleType: 'minimum_balance' | 'percentage_of_check' | 'fixed_amount' | 'custom';
    jsonLogicExpression: string;
    minThreshold?: number;
    maxCap?: number;
    active: boolean;
  }[];
}

/** Value object: loyalty balance */
export type LoyaltyBalance = {
  points: number;
  cashbackPercent: number;
  lastEarnedAt: Date | null;
  lastRedeemedAt: Date | null;
};

/** Value object: earning rule summary */
export type EarnRuleSummary = {
  id: string;
  ruleType: string;
  multiplier: number;
  isActive: boolean;
};

/** Value object: redemption summary */
export type RedemptionSummary = {
  id: string;
  amount: number;
  type: 'points' | 'cashback';
  wasSuccessful: boolean;
};

/** Domain event: points earned */
export class PointsEarned extends DomainEvent {
  readonly type = 'loyalty.points.earned';
  readonly payload: Record<string, unknown>;
  constructor(
    public clientId: string,
    public programId: string,
    public amount: number,
    public occurredAt: Date = new Date()
  ) {
    super({ aggregateId: clientId, occurredAt });
    this.payload = {
      clientId,
      programId,
      amount: String(amount),
      occurredAt: occurredAt.toISOString(),
    };
  }
}

/** Domain event: points redeemed */
export class PointsRedeemed extends DomainEvent {
  readonly type = 'loyalty.points.redeemed';
  readonly payload: Record<string, unknown>;
  constructor(
    public clientId: string,
    public programId: string,
    public amount: number,
    public redemptionType: 'points' | 'cashback',
    public occurredAt: Date = new Date()
  ) {
    super({ aggregateId: clientId, occurredAt });
    this.payload = {
      clientId,
      programId,
      amount: String(amount),
      redemptionType,
      occurredAt: occurredAt.toISOString(),
    };
  }
}

/** Domain event: balance updated */
export class BalanceUpdated extends DomainEvent {
  readonly type = 'loyalty.balance.updated';
  readonly payload: Record<string, unknown>;
  constructor(
    public clientId: string,
    public newBalance: number,
    public oldBalance: number,
    public occurredAt: Date = new Date()
  ) {
    super({ aggregateId: clientId, occurredAt });
    this.payload = {
      clientId,
      newBalance: String(newBalance),
      oldBalance: String(oldBalance),
      occurredAt: occurredAt.toISOString(),
    };
  }
}

/** Aggregate Root: Loyalty Program */
export class LoyaltyProgram {
  private events: DomainEvent[] = [];
  public createdAt: Date;

  constructor(
    public programId: string,
    public config: LoyaltyConfig,
    public balance: LoyaltyBalance = {
      points: 0,
      cashbackPercent: 0,
      lastEarnedAt: null,
      lastRedeemedAt: null,
    },
    createdAt: Date = new Date()
  ) {
    this.programId = programId;
    this.config = config;
    this.balance = balance;
    this.createdAt = createdAt;
  }

  static create(config: LoyaltyConfig): LoyaltyProgram {
    const program = new LoyaltyProgram(uuidv7(), config);
    program.events.push(new PointsEarned('', config.id, 0));
    return program;
  }

  /** Earn points according to program rules */
  earnPoints(clientId: string, amountUah: number, programId: string): void {
    const { accrualScheme, pointsPerUah, cashbackPercent } = this.config;

    let pointsToAdd = 0;
    let cashbackToAdd = 0;

    if (accrualScheme === 'points_per_uah') {
      pointsToAdd = Math.floor(amountUah * pointsPerUah / 100);
    } else if (accrualScheme === 'cashback_percent') {
      cashbackToAdd = Math.round(amountUah * cashbackPercent / 100);
    } else if (accrualScheme === 'hybrid') {
      pointsToAdd = Math.floor(amountUah * pointsPerUah / 200);
      cashbackToAdd = Math.round(amountUah * cashbackPercent / 200);
    }

    this.balance.points += pointsToAdd;
    this.balance.cashbackPercent += cashbackToAdd;
    this.balance.lastEarnedAt = new Date();

    this.events.push(new PointsEarned(clientId, programId, pointsToAdd));
    this.events.push(new BalanceUpdated(clientId, this.balance.points, this.balance.points - pointsToAdd));
  }

  /** Redeem points */
  redeemPoints(clientId: string, programId: string, amount: number, redemptionType: 'points' | 'cashback'): boolean {
    if (redemptionType === 'points') {
      if (this.balance.points < amount) return false;
      this.balance.points -= amount;
    } else {
      if (this.balance.cashbackPercent < amount) return false;
      this.balance.cashbackPercent -= amount;
    }

    this.balance.lastRedeemedAt = new Date();
    this.events.push(new PointsRedeemed(clientId, programId, amount, redemptionType));
    this.events.push(new BalanceUpdated(clientId, this.balance.points + this.balance.cashbackPercent, this.balance.points + this.balance.cashbackPercent + amount));

    return true;
  }

  /** Get events emitted during lifecycle */
  pullEvents(): DomainEvent[] {
    const events = [...this.events];
    this.events = [];
    return events;
  }

  /** Get events payload for outbox */
  getEventsPayload(): Record<string, any>[] {
    return this.pullEvents().map(e => e.payload);
  }
}
