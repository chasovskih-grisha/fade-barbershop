// Додаткові поля візиту (T-4446, T-4616a, PAY-ADM-09) окремо від мапера, щоб
// toView лишався читабельним і в межах складності.
import { toClientDeposit } from './client-appointment-deposit';
import type { BookingRow } from './client-appointments.view';

export const nameOf = (map: Map<string, string>, id: string): string => map.get(id) ?? '';

export function extraFields(
  row: BookingRow,
  domainStatus: string,
  extra: {
    hold?: { expiresAt: Date; status: string } | undefined;
    refund?: { status: string; amount: number | null } | undefined;
  } = {}
) {
  const { hold, refund } = extra;
  return {
    // Тільки ID: фото лежить у приватному бакеті (ADR 0008 §2), підписаний
    // URL клієнт отримує з GET /booking/reference-photos/:id (REF-WEB-03).
    referenceId: row.haircutReferenceId,
    referenceComment: row.appointmentComment ?? '',
    canEditReference: domainStatus === 'booked',
    canBookAgain: row.partyId === null,
    // T-4616a: причина скасування приходить із рядка візиту, а не з UI.
    cancelReason: row.cancelReason ?? null,
    // Депозит із снепшота візиту (PAY-ADM-09); діалог скасування читає лише його.
    deposit: toClientDeposit(row, hold, refund),
  };
}
