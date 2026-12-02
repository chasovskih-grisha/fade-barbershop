// T-4431: прив'язка чату Viber/Telegram до номера телефону без авторизації.
// Бот віддає клієнту токен, клієнт надсилає його боту, бот повертає телефону
// прив'язку. Токен — не сесія: короткий строк, підпис і один канал усередині.

import { createHmac, timingSafeEqual } from 'node:crypto';

export type MessengerChannel = 'viber' | 'telegram';

/** Скільки живе токен прив'язки: клієнт встигає відкрити чат, але не довше. */
export const LINK_TOKEN_TTL_MS = 15 * 60_000;

export interface LinkClaim {
  phone: string;
  channel: MessengerChannel;
}

interface TokenPayload extends LinkClaim {
  /** Момент видачі, ms. */
  iat: number;
}

type MutablePayload = Partial<TokenPayload>;

const sign = (payload: string, secret: string): string =>
  createHmac('sha256', secret).update(payload).digest('base64url');

/** Одноразовий токен прив'язки: підписаний телефон, канал і момент видачі. */
export function createLinkToken(input: {
  claim: LinkClaim;
  now: Date;
  secret: string;
}): string {
  const payload = Buffer.from(
    JSON.stringify({ ...input.claim, iat: input.now.getTime() } satisfies TokenPayload)
  ).toString('base64url');
  return `${payload}.${sign(payload, input.secret)}`;
}

function payloadOf(payload: string): MutablePayload | null {
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as MutablePayload;
  } catch {
    return null;
  }
}

function signatureMatches(payload: string, signature: string, secret: string): boolean {
  const given = Buffer.from(signature);
  const want = Buffer.from(sign(payload, secret));
  return given.length === want.length && timingSafeEqual(given, want);
}

function claimOf(parsed: MutablePayload, now: Date, ttlMs: number): LinkClaim | null {
  if (parsed.channel !== 'viber' && parsed.channel !== 'telegram') return null;
  if (typeof parsed.phone !== 'string' || parsed.phone.trim() === '') return null;
  if (typeof parsed.iat !== 'number' || !Number.isFinite(parsed.iat)) return null;
  const age = now.getTime() - parsed.iat;
  if (age < 0 || age > ttlMs) return null;
  return { phone: parsed.phone, channel: parsed.channel };
}

/**
 * Твердження з токена або `null`: підпис не той, строк минув, поля не ті.
 * `null` — це відмова, а не виняток: бот відповідає користувачу, а не падає.
 */
export function readLinkToken(
  token: string,
  input: { now: Date; secret: string; ttlMs?: number }
): LinkClaim | null {
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return null;
  if (!signatureMatches(payload, signature, input.secret)) return null;
  const parsed = payloadOf(payload);
  if (!parsed) return null;
  return claimOf(parsed, input.now, input.ttlMs ?? LINK_TOKEN_TTL_MS);
}
