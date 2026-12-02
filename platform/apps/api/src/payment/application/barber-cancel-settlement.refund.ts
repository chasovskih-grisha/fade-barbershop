// T-094: повернення депозиту для скасованого «барбер недоступний» візиту.
import { RefundStatus } from '../domain/refund.entity';
import {
  BARBER_UNAVAILABLE_REASON,
  type BarberCancelSettlementResult,
  type CancelSettlementRefunds,
} from './barber-cancel-settlement.ports';

/** Провайдер міг віддати id/статус лише в тексті помилки. */
function failureDetails(error: unknown): { refundId?: string; refundStatus?: RefundStatus } {
  if (!(error instanceof Error)) return {};
  const status = error.message.includes('failed') ? RefundStatus.FAILED : undefined;
  const id = error.message.includes('refundId')
    ? error.message.match(/refundId[=:](\S+)/)?.[1]
    : undefined;
  return { ...(id ? { refundId: id } : {}), ...(status ? { refundStatus: status } : {}) };
}

/** Ініціює повернення суми всіх списань візиту; ключ ідемпотентності — візит. */
export async function refundCaptured(
  refunds: CancelSettlementRefunds,
  input: {
    appointmentId: string;
    captured: Array<{ amount: number }>;
    holdReleased: boolean;
  }
): Promise<BarberCancelSettlementResult> {
  const { appointmentId, captured, holdReleased } = input;
  const amount = captured.reduce((sum, payment) => sum + payment.amount, 0);
  try {
    const { refund, isDuplicate } = await refunds.initiateRefund(
      appointmentId,
      amount,
      BARBER_UNAVAILABLE_REASON,
      `barber_unavailable_${appointmentId}`
    );
    if (refund.status === 'failed') {
      return {
        outcome: 'refund_failed',
        holdReleased,
        amount: refund.amount,
        refundId: refund.refundId,
        refundStatus: refund.status,
        failureReason: refund.adminNote ?? 'acquiring_or_receipt_failed',
      };
    }
    return {
      outcome: isDuplicate ? 'refund_replayed' : 'refund_initiated',
      holdReleased,
      amount: refund.amount,
      refundId: refund.refundId,
      refundStatus: refund.status,
    };
  } catch (error) {
    // Повернення не вдалося — рішення по конфлікту вже закрите, візит
    // скасований, а refund лишається видимим для retry T-094.
    return {
      outcome: 'refund_failed',
      holdReleased,
      amount,
      ...failureDetails(error),
      failureReason: error instanceof Error ? error.message : String(error),
    };
  }
}
