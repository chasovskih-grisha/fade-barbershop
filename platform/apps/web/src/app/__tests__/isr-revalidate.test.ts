// T-4808: публічні контентні сторінки віддаються через ISR, а не рендеряться на
// кожен запит. Гейт читає джерела (імпорт сторінок тягне @fade/ui і браузерні
// модулі), тому регресія «прибрали revalidate» падає тут, а не на проді.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const REVALIDATE = /^export const revalidate = (\d+);$/m;

const PUBLIC_CONTENT_PAGES = [
  'blog/[slug]/page.tsx',
  'services/[service-slug]/page.tsx',
  'barbers/[slug]/page.tsx',
];

const read = (page: string): string => readFileSync(join(__dirname, '..', page), 'utf-8');

describe('ISR на публічних контентних сторінках (T-4808)', () => {
  it.each(PUBLIC_CONTENT_PAGES)('%s кешується на 5 хвилин', (page) => {
    const match = REVALIDATE.exec(read(page));

    expect(match).not.toBeNull();
    expect(Number(match?.[1])).toBe(300);
  });

  it('адмінка не потрапляє під ISR-кеш', () => {
    expect(PUBLIC_CONTENT_PAGES.some((page) => page.includes('admin'))).toBe(false);
  });
});
