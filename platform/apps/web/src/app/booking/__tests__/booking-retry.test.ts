// T-053g: повтор має перезапускати запит (а не перечитувати той самий проміс)
// і торкатися лише збоїв, що минають самі.
import { ApiError, RETRY_ATTEMPTS, isRetryable, retryDelayMs, withRetry } from '../booking-retry';

const noSleep = () => Promise.resolve();

describe('booking-retry — політика повторів', () => {
  it('повторює запит після 503 і повертає успішну відповідь', async () => {
    const request = jest.fn().mockRejectedValueOnce(new ApiError(503)).mockResolvedValueOnce('ok');

    await expect(withRetry(request, noSleep)).resolves.toBe('ok');
    expect(request).toHaveBeenCalledTimes(2);
  });

  it('не повторює 409 — зайнятий слот сам не звільниться', async () => {
    const request = jest.fn().mockRejectedValue(new ApiError(409));

    await expect(withRetry(request, noSleep)).rejects.toThrow('API error 409');
    expect(request).toHaveBeenCalledTimes(1);
  });

  it('не повторює 400 — некоректний запит не стане коректним', async () => {
    const request = jest.fn().mockRejectedValue(new ApiError(400));

    await expect(withRetry(request, noSleep)).rejects.toThrow('API error 400');
    expect(request).toHaveBeenCalledTimes(1);
  });

  it('повторює мережевий збій, коли відповіді не було', async () => {
    const request = jest
      .fn()
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce('ok');

    await expect(withRetry(request, noSleep)).resolves.toBe('ok');
    expect(request).toHaveBeenCalledTimes(2);
  });

  it('після ліміту спроб віддає останню помилку', async () => {
    const request = jest.fn().mockRejectedValue(new ApiError(502));

    await expect(withRetry(request, noSleep)).rejects.toThrow('API error 502');
    expect(request).toHaveBeenCalledTimes(RETRY_ATTEMPTS);
  });

  it('відрізняє збої, що минають самі, від решти', () => {
    expect(isRetryable(new ApiError(429))).toBe(true);
    expect(isRetryable(new ApiError(404))).toBe(false);
    expect(isRetryable(new Error('boom'))).toBe(false);
  });

  it('подвоює затримку і не перевищує стелі', () => {
    expect(retryDelayMs(1)).toBe(2000);
    expect(retryDelayMs(2)).toBe(4000);
    expect(retryDelayMs(5)).toBe(8000);
  });
});
