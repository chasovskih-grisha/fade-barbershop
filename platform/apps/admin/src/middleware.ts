import { NextResponse, type NextRequest } from 'next/server';
import { buildCsp, createNonce, cspMode } from './lib/csp';

// T-4806: CSP з nonce на кожен запит адмінки. HSTS/nosniff/X-Frame-Options
// лишаються в next.config.js (вони однакові для всіх відповідей).
export function middleware(request: NextRequest) {
  const nonce = createNonce();
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set('Content-Security-Policy', buildCsp(nonce, cspMode()));
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
