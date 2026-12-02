// T-2600b (on-page SEO): одна перевірка на базові on-page-вимоги, якої не було.
// Публічні сторінки мусять нести title, description і canonical за шаблоном
// `pageMetadata`, а гостьові поверхні (кабінети, вхід, оплата, вбудований
// віджет) — закриватися від індексації. Раніше це ніхто не перевіряв: meta на
// сторінках міг зникнути, а кабінет — потрапити в індекс як тонка копія.

import { NAV_ITEMS } from '../components/shell/nav-items';

const SITE = 'https://fade.com.ua';
const MIN_DESCRIPTION = 60;

interface PageMeta {
  title?: unknown;
  description?: unknown;
  alternates?: { canonical?: string };
  openGraph?: { url?: string };
  robots?: { index?: boolean; follow?: boolean };
}

interface MetadataModule {
  metadata?: PageMeta;
  generateMetadata?: (ctx: { searchParams?: Record<string, string> }) => Promise<PageMeta>;
}

/** Модуль вантажиться з тим env, з яким його побачить Next (siteUrl читається при імпорті). */
function load(request: () => unknown): MetadataModule {
  let mod: unknown;
  jest.isolateModules(() => {
    mod = request();
  });
  return mod as MetadataModule;
}

async function metadataOf(
  request: () => unknown,
  ctx: { searchParams?: Record<string, string> } = {}
): Promise<PageMeta | undefined> {
  const mod = load(request);
  return mod.generateMetadata ? mod.generateMetadata(ctx) : mod.metadata;
}

/** Публічні сторінки, які сайт рекламує в навігації та sitemap. */
const PUBLIC_PAGES: Array<{
  path: string;
  load: () => unknown;
  ctx?: { searchParams?: Record<string, string> };
}> = [
  { path: '/', load: () => require('../page') },
  { path: '/services', load: () => require('../services/page') },
  { path: '/locations', load: () => require('../locations/page') },
  { path: '/barbers', load: () => require('../barbers/page') },
  { path: '/blog', load: () => require('../blog/page'), ctx: { searchParams: {} } },
];

/** Гостьові поверхні: індексувати їх не можна — це не публічний контент. */
const PRIVATE_PAGES: Array<{ path: string; load: () => unknown }> = [
  { path: '/account', load: () => require('../account/layout') },
  { path: '/barber', load: () => require('../barber/layout') },
  { path: '/booking', load: () => require('../booking/layout') },
  { path: '/login', load: () => require('../login/layout') },
  { path: '/widget', load: () => require('../widget/layout') },
];

beforeAll(() => {
  process.env.NEXT_PUBLIC_SITE_URL = SITE;
});

afterAll(() => {
  delete process.env.NEXT_PUBLIC_SITE_URL;
});

describe('on-page metadata of public pages (T-2600b)', () => {
  it.each(PUBLIC_PAGES)(
    '$path carries a title, a description and its own canonical',
    async (page) => {
      const meta = await metadataOf(page.load, page.ctx);

      expect(typeof meta?.title === 'string' ? meta.title.trim() : '').not.toBe('');
      expect(String(meta?.description ?? '').length).toBeGreaterThanOrEqual(MIN_DESCRIPTION);
      expect(meta?.alternates?.canonical).toBe(`${SITE}${page.path}`);
      expect(meta?.openGraph?.url).toBe(`${SITE}${page.path}`);
    }
  );

  it('gives every public page a distinct title', async () => {
    const titles: unknown[] = [];
    for (const page of PUBLIC_PAGES) {
      titles.push((await metadataOf(page.load, page.ctx))?.title);
    }
    expect(new Set(titles).size).toBe(titles.length);
  });

  it('links every advertised public page from the shell navigation', () => {
    const hrefs = NAV_ITEMS.map((item) => item.href);
    for (const page of PUBLIC_PAGES) {
      expect(hrefs).toContain(page.path);
    }
  });
});

describe('guest surfaces stay out of the index (T-2600b)', () => {
  it.each(PRIVATE_PAGES)('$path is noindex', async (page) => {
    const meta = await metadataOf(page.load);

    expect(meta?.robots).toEqual(expect.objectContaining({ index: false, follow: false }));
  });
});
