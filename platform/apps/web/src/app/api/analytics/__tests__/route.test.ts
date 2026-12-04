/**
 * @jest-environment node
 */
import { GET, POST } from '../route';
import { NextRequest } from 'next/server';

const post = (body: unknown, headers: Record<string, string> = { host: 'fade.test' }) =>
  new NextRequest('http://fade.test/_analytics', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

describe('Analytics API Route', () => {
  it('accepts a valid pre-launch batch with 204', async () => {
    const res = await POST(post({ events: [{ event: 'page_view', params: { page: 'Home' } }] }));

    expect(res.status).toBe(204);
  });

  it('rejects a malformed payload with 400', async () => {
    const invalid = await POST(post({ events: [] }));
    expect(invalid.status).toBe(400);

    const brokenJson = await POST(post('not-json'));
    expect(brokenJson.status).toBe(400);
  });

  it('rejects a foreign origin with 403', async () => {
    const res = await POST(
      post({ events: [{ event: 'page_view' }] }, { host: 'fade.test', origin: 'https://evil.test' })
    );

    expect(res.status).toBe(403);
  });

  it('returns 405 for GET', async () => {
    const res = await GET();
    expect(res.status).toBe(405);
  });
});
