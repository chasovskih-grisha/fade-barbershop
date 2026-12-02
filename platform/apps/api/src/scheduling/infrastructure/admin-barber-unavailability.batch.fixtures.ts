// Harness for the batch unavailability spec (T-4616b): controller with stubbed
// use cases and a recording settlement stub.
import type { Request } from 'express';
import { AdminBarberUnavailabilityController } from './admin-barber-unavailability.controller';
import type { ResolveShiftConflict } from '../application/resolve-shift-conflict.use-case';
import type { BarberCancelSettlementResult } from '../../payment/application/barber-cancel-settlement.use-case';

export const request = { adminUserId: 'founder-1' } as unknown as Request;

export function controllerWithBatch(
  outcomes: Awaited<ReturnType<ResolveShiftConflict['executeMany']>>
) {
  const settle = jest.fn(
    async (input: { appointmentId: string }): Promise<BarberCancelSettlementResult> => ({
      outcome: 'refund_initiated',
      holdReleased: true,
      amount: 210,
      refundId: `barber_unavailable_${input.appointmentId}`,
      refundStatus: 'completed',
    })
  );
  const controller = new AdminBarberUnavailabilityController(
    { execute: jest.fn() } as never,
    { execute: jest.fn() } as never,
    { execute: jest.fn(), executeMany: jest.fn(async () => outcomes) } as never,
    { settle } as never
  );
  return { controller, settle };
}
