import { setAnalyticsSink, trackBarberEvent } from './analytics';

describe('trackBarberEvent', () => {
  afterEach(() => setAnalyticsSink(null));

  it('forwards the event and its parameters to the registered sink', () => {
    const sink = jest.fn();
    setAnalyticsSink(sink);

    trackBarberEvent('barber_profile_viewed', { barber_id: 'b1' });

    expect(sink).toHaveBeenCalledWith('barber_profile_viewed', { barber_id: 'b1' });
  });

  it('does not throw before a provider is connected', () => {
    expect(() => trackBarberEvent('barber_shared', { barber_id: 'b1' })).not.toThrow();
  });
});
