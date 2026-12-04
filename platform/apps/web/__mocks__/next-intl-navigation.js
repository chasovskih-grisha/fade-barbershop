// Jest-заглушка ESM-модулів next-intl/routing і next-intl/navigation.
// Пакет постачається як ESM, який jest не трансформує; сторінки в тестах
// рендеряться без NextIntlClientProvider, тому навігація зводиться до
// звичайного next/link і no-op router.
const NextLink = require('next/link').default;

function defineRouting(config) {
  return config;
}

function createNavigation() {
  return {
    Link: NextLink,
    redirect: () => undefined,
    usePathname: () => '/',
    useRouter: () => ({ push: () => undefined, replace: () => undefined, back: () => undefined }),
    getPathname: () => '/',
  };
}

module.exports = { defineRouting, createNavigation };
