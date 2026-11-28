import type { Article, ArticleBlock } from '@fade/contracts';

// RSS стрічка блогу (T-2300c): повний текст статті — це наші блоки, зроблені
// на сервері. У `<description>` іде текст, а не розмітка: екрановані теги
// читач бачив би буквально, тож блоки спершу стають текстом, а екранування
// захищає канал від `<`/`&` уже в самих словах. Чернетка у стрічку не потрапляє.

const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;',
};

export function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ESCAPES[char] ?? char);
}

function blockToText(block: ArticleBlock): string {
  switch (block.type) {
    case 'list':
      return block.items.join(' ');
    // Зображення не має власного тексту: у стрічку йде лише підпис редактора.
    case 'image':
      return block.caption ?? '';
    default:
      return block.text;
  }
}

export function blocksToText(blocks: ArticleBlock[] | undefined): string {
  return (blocks ?? [])
    .map(blockToText)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Текст статті без розмітки: старі записи зберігають тіло як HTML, тож у
 * `<description>` воно йде очищеним, а не тегами (T-2300c). */
export function bodyToText(body: string | undefined): string {
  return (body ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function itemXml(article: Article, base: string): string {
  const link = `${base}/blog/${article.slug}`;
  const parts = [
    `<title>${escapeXml(article.title)}</title>`,
    `<link>${escapeXml(link)}</link>`,
    `<guid isPermaLink="true">${escapeXml(link)}</guid>`,
    article.publishedAt ? `<pubDate>${new Date(article.publishedAt).toUTCString()}</pubDate>` : '',
    // Контракт обіцяє blocks, але старіший API їх не віддає: стрічка лишається
    // валідною, а не падає на побудові (T-2300c, принцип «деградація, не 500»).
    // Стаття без блоків (HTML-тіло legacy-запису) віддає текст із `body`.
    `<description>${escapeXml(blocksToText(article.blocks) || bodyToText(article.body))}</description>`,
    ...(article.tags ?? []).map((tag) => `<category>${escapeXml(tag)}</category>`),
  ];
  return `<item>${parts.filter(Boolean).join('')}</item>`;
}

export function buildRssFeed(articles: Article[], base: string): string {
  const published = articles.filter((article) => article.publishedAt !== null);
  const latest = published.reduce<string | null>(
    (max, article) => (!max || article.updatedAt > max ? article.updatedAt : max),
    null
  );
  const channel = [
    '<title>Блог Fade</title>',
    `<link>${escapeXml(`${base}/blog`)}</link>`,
    '<description>Стрижки, догляд і життя барбершопу FADE.</description>',
    '<language>uk</language>',
    latest ? `<lastBuildDate>${new Date(latest).toUTCString()}</lastBuildDate>` : '',
    ...published.map((article) => itemXml(article, base)),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel>${channel.filter(Boolean).join('')}</channel></rss>`;
}
