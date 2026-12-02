// Harness for the PaymentModule settlement spec (T-4616b): real module wiring,
// stubbed payment edges.
import { Test } from '@nestjs/testing';
import type { Request } from 'express';
import { ResolveShiftConflict } from '../scheduling/application/resolve-shift-conflict.use-case';
import { DepositHoldService } from '../scheduling/application/deposit-hold.service';
import { PaymentStatus } from '../billing/domain/payment-status.enum';
import { T094Refund } from './application/refund.use-case';
import {
  APPOINTMENT_PAYMENT_REPOSITORY,
  BOOKING_PAYMENT_REPOSITORY,
  PaymentModule,
} from './payment.module';

export const request = { adminUserId: 'founder-1' } as unknown as Request;

export type Outcomes = Awaited<ReturnType<ResolveShiftConflict['executeMany']>>;

export async function bootModule(outcomes: Outcomes) {
  const refund = jest.fn(async (bookingId: string) => ({
    refund: { refundId: `refund_${bookingId}`, status: 'completed', amount: 300 },
    isDuplicate: false,
  }));
  const moduleRef = await Test.createTestingModule({ imports: [PaymentModule] })
    // Візит без попереднього повернення; гроші — один списаний депозит 300.
    .overrideProvider(BOOKING_PAYMENT_REPOSITORY)
    .useValue({ findById: async () => ({ refundId: null }), save: async () => undefined })
    .overrideProvider(APPOINTMENT_PAYMENT_REPOSITORY)
    .useValue({
      findByAppointmentId: async () => [{ amount: 300, status: PaymentStatus.DEPOSIT_PAID }],
    })
    .overrideProvider(T094Refund)
    .useValue({ initiateRefund: refund })
    .overrideProvider(DepositHoldService)
    .useValue({ release: async () => true })
    // Межа, що не є предметом тесту: рішення по конфлікту вже перевірене окремо.
    .overrideProvider(ResolveShiftConflict)
    .useValue({ execute: jest.fn(), executeMany: jest.fn(async () => outcomes) })
    .compile();
  return { moduleRef, refund };
}
