import {
  DeliveryFailedError,
  sendWithFallback,
  type ChannelSender,
} from './send-with-fallback';

const message = { to: '+380671112233', text: 'FADE: запис підтверджено' };

const okSender = (): ChannelSender & { calls: string[] } => {
  const calls: string[] = [];
  return {
    calls,
    send: async (input) => {
      calls.push(input.text);
    },
  };
};

const failingSender = (reason: string): ChannelSender => ({
  send: async () => {
    throw new Error(reason);
  },
});

describe('sendWithFallback — T-4431', () => {
  it('delivers through the first channel and stops', async () => {
    const sms = okSender();
    const viber = okSender();
    const result = await sendWithFallback({
      order: ['sms', 'viber'],
      message,
      senders: { sms, viber },
    });

    expect(result.delivered).toBe('sms');
    expect(sms.calls).toEqual([message.text]);
    expect(viber.calls).toEqual([]);
  });

  it('falls through to the next channel when the first fails', async () => {
    const viber = okSender();
    const result = await sendWithFallback({
      order: ['sms', 'viber'],
      message,
      senders: { sms: failingSender('carrier rejected'), viber },
    });

    expect(result.delivered).toBe('viber');
    expect(result.attempts).toEqual([
      { channel: 'sms', ok: false, error: 'carrier rejected' },
      { channel: 'viber', ok: true },
    ]);
    expect(viber.calls).toEqual([message.text]);
  });

  it('records a channel that has no sender instead of skipping it silently', async () => {
    const telegram = okSender();
    const result = await sendWithFallback({
      order: ['sms', 'telegram'],
      message,
      senders: { telegram },
    });

    expect(result.attempts[0]).toEqual({
      channel: 'sms',
      ok: false,
      error: 'sender is not configured',
    });
    expect(result.delivered).toBe('telegram');
  });

  it('fails with every attempt when no channel delivers', async () => {
    await expect(
      sendWithFallback({
        order: ['sms', 'viber'],
        message,
        senders: { sms: failingSender('timeout'), viber: failingSender('blocked') },
      })
    ).rejects.toMatchObject({
      name: 'DeliveryFailedError',
      attempts: [
        { channel: 'sms', ok: false, error: 'timeout' },
        { channel: 'viber', ok: false, error: 'blocked' },
      ],
    });
  });

  it('exposes the attempts on the error instance', async () => {
    const error = await sendWithFallback({
      order: ['telegram'],
      message,
      senders: {},
    }).catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(DeliveryFailedError);
    expect((error as DeliveryFailedError).attempts).toEqual([
      { channel: 'telegram', ok: false, error: 'sender is not configured' },
    ]);
  });
});
