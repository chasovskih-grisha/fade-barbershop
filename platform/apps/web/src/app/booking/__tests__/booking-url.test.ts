import { buildBookingSearch, readResumeStep, syncBookingUrl } from '../booking-url';

describe('booking URL state', () => {
  it('reads a 1-based step from the query and returns it 0-based', () => {
    expect(readResumeStep('?step=3')).toBe(2);
    expect(readResumeStep('?location=loc-1&step=6')).toBe(5);
  });

  it('ignores missing, malformed and out-of-range steps', () => {
    expect(readResumeStep('')).toBeUndefined();
    expect(readResumeStep('?step=')).toBeUndefined();
    expect(readResumeStep('?step=abc')).toBeUndefined();
    expect(readResumeStep('?step=2.5')).toBeUndefined();
    expect(readResumeStep('?step=0')).toBeUndefined();
    expect(readResumeStep('?step=99')).toBeUndefined();
    expect(readResumeStep('?step=-1')).toBeUndefined();
  });

  it('builds a stable query skipping the first step and empty selections', () => {
    expect(buildBookingSearch({ step: 0 })).toBe('');
    expect(
      buildBookingSearch({ step: 1, location: 'loc-1', service: 'svc-2', barber: 'brb-3' })
    ).toBe('?step=2&location=loc-1&service=svc-2&barber=brb-3');
    expect(buildBookingSearch({ location: '  ', service: 'svc-2' })).toBe('?service=svc-2');
  });

  it('writes the address once and skips identical updates', () => {
    const replaceState = jest.fn();
    const original = globalThis.history;
    Object.defineProperty(globalThis, 'history', {
      configurable: true,
      value: { ...original, state: null, replaceState },
    });
    Object.defineProperty(globalThis, 'location', {
      configurable: true,
      value: { pathname: '/booking', search: '' },
    });

    syncBookingUrl({ step: 2, location: 'loc-1' });
    expect(replaceState).toHaveBeenCalledWith(null, '', '/booking?step=3&location=loc-1');

    replaceState.mockClear();
    Object.defineProperty(globalThis, 'location', {
      configurable: true,
      value: { pathname: '/booking', search: '?step=3&location=loc-1' },
    });
    syncBookingUrl({ step: 2, location: 'loc-1' });
    expect(replaceState).not.toHaveBeenCalled();
  });
});
