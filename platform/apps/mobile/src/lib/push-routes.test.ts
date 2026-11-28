import { pushTarget } from '@/lib/push-routes';

const HOME = '/';
const VISITS = '/(client)/account/appointments';

describe('T-4428: push route schema', () => {
  it('opens the visit card for a booking reminder', () => {
    expect(pushTarget({ route: 'booking' })).toBe(VISITS);
  });

  it('opens the visit card for a payment status push', () => {
    expect(pushTarget({ route: 'payment' })).toBe(VISITS);
  });

  it('opens the feedback screen for a new review push', () => {
    expect(pushTarget({ route: 'review' })).toBe('/(client)/feedbacks');
  });

  it('opens the chat of the appointment named in the push', () => {
    expect(pushTarget({ route: 'chat', appointmentId: 'a-1' })).toBe(
      '/(client)/appointment/a-1/chat'
    );
  });

  it('falls back to the main screen when the chat push names no appointment', () => {
    expect(pushTarget({ route: 'chat' })).toBe(HOME);
  });

  it('falls back to the main screen for an unknown route', () => {
    expect(pushTarget({ route: 'receipts' })).toBe(HOME);
  });

  it('falls back to the main screen for a non-string route', () => {
    expect(pushTarget({ route: 42 })).toBe(HOME);
  });

  it('falls back to the main screen when the push carries no data', () => {
    expect(pushTarget(undefined)).toBe(HOME);
    expect(pushTarget(null)).toBe(HOME);
    expect(pushTarget({})).toBe(HOME);
  });
});
