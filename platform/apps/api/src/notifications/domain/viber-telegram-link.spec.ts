import { createHmac } from 'node:crypto';

import { LINK_TOKEN_TTL_MS, createLinkToken, readLinkToken } from './viber-telegram-link';

const secret = 'link-secret';
const now = new Date('2026-11-30T12:00:00');

describe("T-4431 — прив'язка чату до номера", () => {
  it('reads back the phone and channel it was issued for', () => {
    const token = createLinkToken({
      claim: { phone: '+380671112233', channel: 'telegram' },
      now,
      secret,
    });
    expect(readLinkToken(token, { now, secret })).toEqual({
      phone: '+380671112233',
      channel: 'telegram',
    });
  });

  it('refuses a token signed with another secret', () => {
    const token = createLinkToken({
      claim: { phone: '+380671112233', channel: 'viber' },
      now,
      secret,
    });
    expect(readLinkToken(token, { now, secret: 'other' })).toBeNull();
  });

  it('refuses a tampered payload', () => {
    const token = createLinkToken({
      claim: { phone: '+380671112233', channel: 'viber' },
      now,
      secret,
    });
    const [payload, signature] = token.split('.');
    const forged = Buffer.from(
      JSON.stringify({ phone: '+380999999999', channel: 'viber', iat: now.getTime() })
    ).toString('base64url');
    expect(payload).not.toBe(forged);
    expect(readLinkToken(`${forged}.${signature ?? ''}`, { now, secret })).toBeNull();
  });

  it('expires after the token lifetime', () => {
    const token = createLinkToken({
      claim: { phone: '+380671112233', channel: 'viber' },
      now,
      secret,
    });
    const later = new Date(now.getTime() + LINK_TOKEN_TTL_MS + 1);
    expect(readLinkToken(token, { now: later, secret })).toBeNull();
  });

  it('refuses a token issued in the future', () => {
    const token = createLinkToken({
      claim: { phone: '+380671112233', channel: 'viber' },
      now: new Date(now.getTime() + 60_000),
      secret,
    });
    expect(readLinkToken(token, { now, secret })).toBeNull();
  });

  it('refuses a channel it does not serve', () => {
    const payload = Buffer.from(
      JSON.stringify({ phone: '+380671112233', channel: 'whatsapp', iat: now.getTime() })
    ).toString('base64url');
    const signature = createHmac('sha256', secret).update(payload).digest('base64url');
    expect(readLinkToken(`${payload}.${signature}`, { now, secret })).toBeNull();
  });
});
