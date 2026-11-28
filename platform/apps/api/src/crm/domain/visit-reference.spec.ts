// Специфікація снепшоту референсу в історії візиту (T-043, патерн T-061):
// подія reference_changed переписує референс/коментар факту, статус не чіпає;
// явно порожнє значення очищає поле, відсутній ключ лишає попереднє; повторна
// доставка тієї самої події дає той самий факт. Чистий домен, без БД.

import { applyVisitEvent, type Visit } from './visit';
import { applyReferenceChange, isReferenceChange } from './visit-reference';

const at = (iso: string) => new Date(iso);

const visit = (): Visit => ({
  appointmentId: 'apt-1',
  clientId: 'client-1',
  barberId: 'barber-1',
  locationId: 'loc-1',
  status: 'confirmed',
  start: '10:00',
  end: '10:30',
  referenceId: null,
  comment: null,
  occurredAt: at('2026-11-02T09:00:00Z'),
});

const referenceEvent = (payload: Record<string, unknown>) => ({
  type: 'scheduling.appointment.reference_changed',
  occurredAt: at('2026-11-02T09:10:00Z'),
  payload: { appointmentId: 'apt-1', ...payload },
});

describe('снепшот референсу у візиті (T-043)', () => {
  it('подія референсу переписує снепшот і не чіпає статус', () => {
    const next = applyVisitEvent(
      visit(),
      referenceEvent({ haircutReferenceId: 'photo-1', comment: 'коротше з боків' }),
      'client-1'
    ) as Visit;

    expect(next).toMatchObject({
      status: 'confirmed',
      referenceId: 'photo-1',
      comment: 'коротше з боків',
      occurredAt: at('2026-11-02T09:10:00Z'),
    });
  });

  it('порожнє значення очищає поле, відсутній ключ лишає попереднє', () => {
    const withReference = applyReferenceChange(
      visit(),
      referenceEvent({ haircutReferenceId: 'photo-1', comment: 'старий' })
    );
    const cleared = applyReferenceChange(withReference, referenceEvent({ haircutReferenceId: '' }));

    expect(cleared.referenceId).toBeNull();
    expect(cleared.comment).toBe('старий');
  });

  it('повторна доставка тієї самої події дає той самий факт (ADR 0009)', () => {
    const first = applyReferenceChange(visit(), referenceEvent({ comment: 'раз' }));
    const again = applyReferenceChange(first, referenceEvent({ comment: 'раз' }));

    expect(again).toEqual(first);
  });

  it('чужий тип не є зміною референсу', () => {
    expect(isReferenceChange('scheduling.appointment.booked')).toBe(false);
    expect(isReferenceChange('scheduling.appointment.reference_changed')).toBe(true);
  });
});
