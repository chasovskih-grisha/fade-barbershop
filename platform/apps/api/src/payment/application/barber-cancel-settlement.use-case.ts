// T-4616a/ADR 0056 §7: «барбер недоступний» не є окремою підставою повернення —
// гроші йдуть звичайним шляхом політики депозиту. Але візит скасовано, тож
// утримання крісла мусить зникнути негайно, а списаний депозит — поїхати назад
// (T-094). Цей клас — міст між рішенням по конфлікту і платіжним журналом.
// Ідемпотентність: ключ `barber_unavailable_<appointmentId>`; T094Refund
// повертає наявний refund, якщо він вже створений.
import { isCapturedPaymentStatus } from '../../billing/domain/payment-status.enum';
import { RefundStatus } from '../domain/refund.entity';
import {
  type BarberCancelSettlementResult,
  type CancelSettlementBookings,
  type CancelSettlementHolds,
  type CancelSettlementPayments,
  type CancelSettlementRefunds,
  type RefundedBooking,
} from './barber-cancel-settlement.ports';
import { refundCaptured } from './barber-cancel-settlement.refund';

export * from './barber-cancel-settlement.ports';

export class BarberCancelSettlement {
  constructor(
    private readonly deps: {
      bookings: CancelSettlementBookings;
      payments: CancelSettlementPayments;
      refunds: CancelSettlementRefunds;
      holds?: CancelSettlementHolds;
    }
  ) {}

  async settle(input: { appointmentId: string }): Promise<BarberCancelSettlementResult> {
    const { appointmentId } = input;
    const holdReleased = (await this.deps.holds?.release(appointmentId)) ?? false;

    // Візит вже має повернення (повторне рішення або скасування клієнтом):
    // гроші вже в дорозі — другий refund не створюємо.
    const booking = await this.deps.bookings.findById(appointmentId);
    if (booking?.refundId) return replayed(booking, holdReleased);

    const payments = await this.deps.payments.findByAppointmentId(appointmentId);
    const captured = payments.filter((payment) => isCapturedPaymentStatus(payment.status));
    if (captured.length === 0) return { outcome: 'released_without_money', holdReleased };

    return this.refund(appointmentId, captured, holdReleased);
  }

  private async refund(
    appointmentId: string,
    captured: Array<{ amount: number }>,
    holdReleased: boolean
  ): Promise<BarberCancelSettlementResult> {
    return refundCaptured(this.deps.refunds, { appointmentId, captured, holdReleased });
  }
}

/**
 * Візит вже має повернення — повторюємо наявний refund, без нового списання.
 * Але `failed` — це не «вже в дорозі»: провайдер відмовив, і рішення має
 * сказати правду, інакше адмінка показує «депозит повертається» поверх збитку.
 */
function replayed(booking: RefundedBooking, holdReleased: boolean): BarberCancelSettlementResult {
  return {
    outcome: booking.refundStatus === RefundStatus.FAILED ? 'refund_failed' : 'refund_replayed',
    holdReleased,
    ...(booking.capturedRefundAmount != null ? { amount: booking.capturedRefundAmount } : {}),
    refundId: booking.refundId ?? '',
    ...(booking.refundStatus ? { refundStatus: booking.refundStatus } : {}),
    ...(booking.refundStatus === RefundStatus.FAILED
      ? { failureReason: 'provider_refund_failed' }
      : {}),
  };
}
