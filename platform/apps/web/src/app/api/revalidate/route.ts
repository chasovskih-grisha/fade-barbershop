import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import { z } from 'zod';

// On-demand revalidation for blog and content. Called after an article is
// published or removed; the secret token keeps it closed to the public.

export const dynamic = 'force-dynamic';

const revalidateSchema = z.object({
  path: z.string({}).optional(),
  tags: z.array(z.string({})).optional(),
});

type RevalidationRequest = z.infer<typeof revalidateSchema>;

function hasValidSecret(request: NextRequest): boolean {
  const secret = request.nextUrl.searchParams.get('secret');
  const token = process.env.NEXT_REVALIDATE_SECRET;
  return Boolean(token && secret === token);
}

async function readRevalidationRequest(
  request: NextRequest
): Promise<{ data: RevalidationRequest } | { response: NextResponse }> {
  const contentType = request.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    return { data: revalidateSchema.parse({}) };
  }

  try {
    const text = await request.text();
    const body: unknown = text.trim().length > 0 ? JSON.parse(text) : {};
    const result = revalidateSchema.safeParse(body);
    if (!result.success) {
      const message = result.error.issues[0]?.message ?? 'Invalid request body format';
      return { response: NextResponse.json({ error: message }, { status: 400 }) };
    }
    return { data: result.data };
  } catch {
    return { response: NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 }) };
  }
}

function applyTags(tags: string[] | undefined): void {
  for (const tag of tags ?? []) revalidateTag(tag);
}

async function revalidateArticles(apiBase: string): Promise<NextResponse> {
  const result = await fetch(`${apiBase}/content/articles?limit=50`, { cache: 'no-store' });
  if (!result.ok) {
    return NextResponse.json(
      { error: 'Failed to fetch articles for revalidation' },
      { status: 502 }
    );
  }
  const articles = (await result.json()) as Array<{ slug?: string }>;
  const paths = ['/blog', ...articles.flatMap((a) => (a.slug ? [`/blog/${a.slug}`] : []))];
  for (const p of paths) revalidatePath(p);
  return NextResponse.json({ revalidated: true, paths });
}

function revalidationError(e: unknown): NextResponse {
  const detail = e instanceof Error ? (e.stack ?? e.message) : String(e);
  process.stderr.write(`Revalidate failed: ${detail}\n`);
  return NextResponse.json({ error: 'Revalidation failed' }, { status: 500 });
}

export async function POST(request: NextRequest) {
  if (!hasValidSecret(request)) {
    return NextResponse.json({ error: 'Invalid secret' }, { status: 401 });
  }

  const parsed = await readRevalidationRequest(request);
  if ('response' in parsed) return parsed.response;

  const { path: targetPath, tags } = parsed.data;
  applyTags(tags);

  try {
    if (targetPath) {
      revalidatePath(targetPath);
      return NextResponse.json({ revalidated: true, paths: [targetPath], tags });
    }
    return await revalidateArticles(process.env.WEB_API_URL ?? 'http://localhost:13000');
  } catch (e) {
    return revalidationError(e);
  }
}
