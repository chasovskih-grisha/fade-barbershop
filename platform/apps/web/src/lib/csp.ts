// T-4806: політика безпеки контенту для сайту. Nonce народжується на кожен
// запит у middleware; Next сам проставляє його на власні інлайн-скрипти, а
// `strict-dynamic` дозволяє довантажувати лише скрипти, які ініціював наш код.
// `style-src 'unsafe-inline'` лишається свідомо: Tailwind і next/font пишуть
// інлайн-стилі, а nonce на стилі Next не проставляє.
// У dev Next збирає клієнт через eval (react-refresh, eval-source-map) і
// відкриває websocket HMR. Без цих винятків гідрація падає і сторінки,
// які довантажують дані в браузері (запис, локації), лишаються порожніми.
// Прод-політика цих винятків не отримує.

export type CspMode = 'development' | 'production';

export function createNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes));
}

export function cspMode(): CspMode {
  return process.env.NODE_ENV === 'development' ? 'development' : 'production';
}

export function buildCsp(nonce: string, mode: CspMode = 'production'): string {
  const dev = mode === 'development';
  const evalSrc = dev ? " 'unsafe-eval'" : '';
  const socketSrc = dev ? ' ws:' : '';
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${evalSrc} https:`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    `connect-src 'self' https:${socketSrc}`,
    "media-src 'self' https:",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
    'upgrade-insecure-requests',
  ].join('; ');
}
