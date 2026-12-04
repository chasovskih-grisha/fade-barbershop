import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

// Приймач pre-launch аналітики: клієнт віддає буфер одним POST-ом на
// `/_analytics` (rewrite у next.config.js → цей обробник). Події не містять
// PII (T-4597); у лог ідуть лише назви та кількість.

const eventSchema = z.object({
  event: z.string().min(1).max(120),
  params: z.record(z.string(), z.unknown()).optional(),
  at: z.number().optional(),
});

const payloadSchema = z.object({
  events: z.array(eventSchema).min(1).max(100),
});

const MAX_BODY_BYTES = 64_000;

export const dynamic = 'force-dynamic';

function isForeignOrigin(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (!origin || !host) return false;
  try {
    return new URL(origin).host !== host;
  } catch {
    return true;
  }
}

export async function POST(request: NextRequest) {
  if (isForeignOrigin(request)) {
    return NextResponse.json({ error: 'forbidden_origin' }, { status: 403 });
  }

  const declaredLength = Number(request.headers.get('content-length') ?? 0);
  if (declaredLength > MAX_BODY_BYTES) {
    return NextResponse.json({ error: 'payload_too_large' }, { status: 413 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const parsed = payloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'invalid_payload' }, { status: 400 });
  }

  console.info(
    `[analytics] flushed ${parsed.data.events.length} pre-launch events: ${parsed.data.events
      .map((entry) => entry.event)
      .join(', ')}`
  );

  return new NextResponse(null, { status: 204 });
}

export async function GET() {
  return NextResponse.json({ error: 'method_not_allowed' }, { status: 405 });
}
