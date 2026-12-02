// Візуальна регресія публічних сторінок (T-4624): три viewport-проєкти й
// поріг 0.1% на знімок. Еталони знімаються лише в Linux-контейнері, що
// збігається з CI, — локальний macOS дає інший рендер шрифтів
// (docs/testing-guidelines.md §1.7). Сервер зовнішній: `pnpm e2e` очікує
// запущені web (:3001) і API (:13000).

import { defineConfig, devices } from '@playwright/test';

const WEB_PORT = process.env.WEB_PORT ?? '3001';
const MAX_DIFF_PIXEL_RATIO = 0.001;

export default defineConfig({
  testDir: './e2e/visual',
  timeout: 30_000,
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'line' : 'list',
  snapshotPathTemplate: '{testDir}/__screenshots__/{testFilePath}/{arg}-{projectName}{ext}',
  expect: {
    timeout: 7_000,
    toHaveScreenshot: { maxDiffPixelRatio: MAX_DIFF_PIXEL_RATIO, animations: 'disabled' },
  },
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    { name: 'tablet', use: { ...devices['iPad Air'] } },
    { name: 'mobile', use: { ...devices['iPhone 14'] } },
  ],
});
