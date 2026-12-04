// T-4806: адмінка не вантажить сторонніх скриптів і не ходить у зовнішні API —
// політика вужча за сайт: connect-src лише власний origin.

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
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${evalSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    `connect-src 'self'${socketSrc}`,
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
    'upgrade-insecure-requests',
  ].join('; ');
}
