import {
  MESSENGER_FIRST,
  QUIET_NIGHT,
  TEST_NOON,
  TEST_PHONE,
  recordingSender,
  standingReader,
} from './deliver-client-message.fakes';
import { DeliverClientMessage } from './deliver-client-message';

const atNight = () => new Date('2026-11-30T23:00:00');

describe('DeliverClientMessage — T-4431', () => {
  it('delivers through the preferred messenger', async () => {
    const sms = recordingSender('ok');
    const viber = recordingSender('ok');
    const deliver = new DeliverClientMessage(
      standingReader({ preference: MESSENGER_FIRST }),
      { sms, viber },
      () => TEST_NOON
    );

    const outcome = await deliver.deliver({ phone: TEST_PHONE, text: 'FADE: нагадування' });

    expect(outcome).toEqual({
      status: 'sent',
      channel: 'viber',
      attempts: [{ channel: 'viber', ok: true }],
    });
    expect(sms.sent).toBe(0);
  });

  it('falls back to SMS when the messenger provider rejects', async () => {
    const sms = recordingSender('ok');
    const deliver = new DeliverClientMessage(
      standingReader({ preference: MESSENGER_FIRST }),
      { sms, viber: recordingSender('fail') },
      () => TEST_NOON
    );

    const outcome = await deliver.deliver({ phone: TEST_PHONE, text: 'FADE: нагадування' });

    expect(outcome.status === 'sent' && outcome.channel).toBe('sms');
    expect(sms.sent).toBe(1);
  });

  it('defers during quiet hours and sends nothing', async () => {
    const sms = recordingSender('ok');
    const deliver = new DeliverClientMessage(standingReader(QUIET_NIGHT), { sms }, atNight);

    await expect(deliver.deliver({ phone: TEST_PHONE, text: 'x' })).resolves.toMatchObject({
      status: 'deferred',
    });
    expect(sms.sent).toBe(0);
  });

  it('lets an urgent message through quiet hours', async () => {
    const sms = recordingSender('ok');
    const deliver = new DeliverClientMessage(standingReader(QUIET_NIGHT), { sms }, atNight);

    await expect(
      deliver.deliver({ phone: TEST_PHONE, text: 'x', urgent: true })
    ).resolves.toMatchObject({ status: 'sent' });
    expect(sms.sent).toBe(1);
  });

  it('skips a phone with no standing, or a client who consented to nothing', async () => {
    const nothing = new DeliverClientMessage(standingReader(null), {}, () => TEST_NOON);
    await expect(nothing.deliver({ phone: TEST_PHONE, text: 'x' })).resolves.toEqual({
      status: 'skipped',
      reason: 'no-standing',
    });

    const noConsent = new DeliverClientMessage(
      standingReader({ preference: { preferred: 'sms', linked: {}, consent: {} } }),
      { sms: recordingSender('ok') },
      () => TEST_NOON
    );
    await expect(noConsent.deliver({ phone: TEST_PHONE, text: 'x' })).resolves.toEqual({
      status: 'skipped',
      reason: 'no-consent',
    });
  });

  it('raises when every channel fails so the caller can retry the event', async () => {
    const deliver = new DeliverClientMessage(
      standingReader({ preference: MESSENGER_FIRST }),
      { sms: recordingSender('fail'), viber: recordingSender('fail') },
      () => TEST_NOON
    );

    await expect(deliver.deliver({ phone: TEST_PHONE, text: 'x' })).rejects.toMatchObject({
      name: 'DeliveryFailedError',
    });
  });
});
