// Снепшот референсу в історії візиту (T-043, патерн T-061): подія
// `scheduling.appointment.reference_changed` статус не змінює — лише
// переписує референс і коментар факту. Ключ, явно присутній у пейлоаді,
// означає «змінити»: порожнє значення очищає поле (контракт редагування
// REF-WEB-04), відсутній ключ лишає попереднє значення.

import type { Visit, VisitEvent } from './visit';

export const REFERENCE_CHANGED_TYPE = 'scheduling.appointment.reference_changed';

export function isReferenceChange(type: string): boolean {
  return type === REFERENCE_CHANGED_TYPE;
}

/** `undefined` — ключа немає; `null` — явно очищено. */
function explicit(
  payload: Record<string, unknown> | undefined,
  key: string
): string | null | undefined {
  if (!payload || !(key in payload)) return undefined;
  const value = payload[key];
  return typeof value === 'string' && value.length > 0 ? value : null;
}

export function applyReferenceChange(visit: Visit, event: VisitEvent): Visit {
  const referenceId = explicit(event.payload, 'haircutReferenceId');
  const comment = explicit(event.payload, 'comment');
  return {
    ...visit,
    referenceId: referenceId === undefined ? visit.referenceId : referenceId,
    comment: comment === undefined ? visit.comment : comment,
    occurredAt: event.occurredAt,
  };
}
