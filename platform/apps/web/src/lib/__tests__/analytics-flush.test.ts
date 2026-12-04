import {
  bufferPreLaunchEvent,
  clearBufferedAnalyticsEvents,
  flushPreLaunchAnalytics,
  getBufferedAnalyticsEvents,
  MAX_BUFFERED_EVENTS,
} from '../analytics';

describe('Analytics — pre-launch buffer and flush', () => {
  beforeEach(() => {
    localStorage.clear();
    window.dataLayer = [];
  });

  it('buffers events and keeps only the newest MAX_BUFFERED_EVENTS', () => {
    for (let i = 0; i < MAX_BUFFERED_EVENTS + 5; i++) {
      bufferPreLaunchEvent('test_event', { index: i });
    }

    const buffered = getBufferedAnalyticsEvents();
    expect(buffered).toHaveLength(MAX_BUFFERED_EVENTS);
    expect(buffered[buffered.length - 1]?.params.index).toBe(MAX_BUFFERED_EVENTS + 4);
  });

  it('flushes the buffer to /_analytics and clears it on success', async () => {
    bufferPreLaunchEvent('page_view', { page: 'Home' });
    const fetchImpl = jest.fn().mockResolvedValue({ ok: true });

    const flushed = await flushPreLaunchAnalytics(fetchImpl as unknown as typeof fetch);

    expect(flushed).toBe(1);
    expect(fetchImpl).toHaveBeenCalledWith(
      '/_analytics',
      expect.objectContaining({ method: 'POST', keepalive: true })
    );
    expect(getBufferedAnalyticsEvents()).toHaveLength(0);
  });

  it('keeps the buffer when the request fails so the next visit retries', async () => {
    bufferPreLaunchEvent('page_view');
    const fetchImpl = jest.fn().mockResolvedValue({ ok: false });

    const flushed = await flushPreLaunchAnalytics(fetchImpl as unknown as typeof fetch);

    expect(flushed).toBe(0);
    expect(getBufferedAnalyticsEvents()).toHaveLength(1);
  });

  it('does nothing when the buffer is empty', async () => {
    const fetchImpl = jest.fn();

    const flushed = await flushPreLaunchAnalytics(fetchImpl as unknown as typeof fetch);

    expect(flushed).toBe(0);
    expect(fetchImpl).not.toHaveBeenCalled();
    clearBufferedAnalyticsEvents();
  });
});
