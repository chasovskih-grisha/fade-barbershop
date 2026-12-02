// T-4616b: контролер недоступності отримує BarberCancelSettlement зі справжньої
// збірки PaymentModule. Якщо провайдер зникне, компіляція модуля впаде — тест
// не може пройти «тихим» пропуском settlement.
import { AdminBarberUnavailabilityController } from '../scheduling/infrastructure/admin-barber-unavailability.controller';
import { BarberCancelSettlement } from './application/barber-cancel-settlement.use-case';
import { bootModule, request } from './payment-module-settlement.fixtures';

describe('PaymentModule → AdminBarberUnavailabilityController (T-4616b)', () => {
  it('збірка дає контролеру справжній BarberCancelSettlement', async () => {
    const { moduleRef } = await bootModule([]);

    expect(moduleRef.get(BarberCancelSettlement)).toBeInstanceOf(BarberCancelSettlement);
    expect(moduleRef.get(AdminBarberUnavailabilityController)).toBeInstanceOf(
      AdminBarberUnavailabilityController
    );
  });

  it('batch cancel повертає гроші за кожним скасованим візитом, не за id конфлікту', async () => {
    const { moduleRef, refund } = await bootModule([
      {
        conflictId: 'conflict-1',
        status: 'resolved',
        changed: true,
        cancelledBookingIds: ['booking-1', 'booking-2'],
      },
    ]);

    const controller = moduleRef.get(AdminBarberUnavailabilityController);
    const response = await controller.resolveBatch(
      { decisions: [{ conflictId: 'conflict-1', decision: 'cancel' }] },
      request
    );

    const settled = refund.mock.calls.map(([bookingId]) => bookingId);
    expect(settled).toEqual(['booking-1', 'booking-2']);
    expect(settled).not.toContain('conflict-1');
    const settlement = (bookingId: string) => ({
      outcome: 'refund_initiated',
      holdReleased: true,
      amount: 300,
      refundId: `refund_${bookingId}`,
      refundStatus: 'completed',
    });
    expect(response.outcomes).toEqual([
      {
        conflictId: 'conflict-1',
        status: 'resolved',
        changed: true,
        cancelledBookingIds: ['booking-1', 'booking-2'],
        settlements: [settlement('booking-1'), settlement('booking-2')],
      },
    ]);
  });

  it('batch reassign не чіпає гроші', async () => {
    const { moduleRef, refund } = await bootModule([
      { conflictId: 'conflict-1', status: 'resolved', changed: true },
    ]);

    await moduleRef.get(AdminBarberUnavailabilityController).resolveBatch(
      {
        decisions: [
          {
            conflictId: 'conflict-1',
            decision: 'reassign',
            barberId: 'barber-2',
            date: '2026-11-27',
            start: '11:00',
            end: '12:00',
          },
        ],
      },
      request
    );

    expect(refund).not.toHaveBeenCalled();
  });
});
