// Єдина Jest-заглушка `@/routing` (next-intl ESM у jest не трансформується).
// Підключена через moduleNameMapper, тож окремі тести більше не мусять
// описувати власний mock лише щоб Link став <a>. Явний jest.mock у тесті
// все ще перекриває цю заглушку.
const NextLink = require('next/link').default;

module.exports = {
  Link: NextLink,
  redirect: () => undefined,
  usePathname: () => '/',
  useRouter: () => ({ push: () => undefined, replace: () => undefined, back: () => undefined }),
  getPathname: () => '/',
  routing: { locales: ['uk', 'en'], defaultLocale: 'uk', localePrefix: 'as-needed' },
};
