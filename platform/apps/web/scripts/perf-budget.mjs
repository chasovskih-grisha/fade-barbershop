#!/usr/bin/env node
// Бюджет продуктивності (T-4619): після `next build` перевіряє, скільки
// JavaScript реально везе кожен маршрут (gzip), і падає, якщо маршрут
// перевищує бюджет. Бюджети свідомо м'які — це запобіжник від регресій,
// а не ціль. Запуск: npm run perf:budget (потрібен попередній build).

import { readFileSync, existsSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const nextDir = join(root, '.next');

const KB = 1024;
// Бюджет — сумарний gzip-JS маршруту, КБ.
const DEFAULT_BUDGET_KB = 340;
const ROUTE_BUDGETS = [
  { prefix: '/booking', kb: 420 },
  { prefix: '/account', kb: 380 },
  { prefix: '/barbers', kb: 360 },
  { prefix: '/locations', kb: 380 },
];

if (!existsSync(nextDir)) {
  console.error('perf-budget: немає .next — спершу `npm run build`');
  process.exit(1);
}

const manifest = JSON.parse(readFileSync(join(nextDir, 'app-build-manifest.json'), 'utf8'));
const pages = manifest.pages ?? {};
const sizes = new Map();

const sizeOf = (file) => {
  if (sizes.has(file)) return sizes.get(file);
  const path = join(nextDir, file);
  if (!existsSync(path)) return 0;
  const bytes = gzipSync(readFileSync(path)).length;
  sizes.set(file, bytes);
  return bytes;
};

const budgetFor = (route) =>
  ROUTE_BUDGETS.find((entry) => route.startsWith(entry.prefix))?.kb ?? DEFAULT_BUDGET_KB;

const rows = Object.entries(pages)
  .map(([route, files]) => ({
    route,
    kb: files.reduce((sum, file) => sum + sizeOf(file), 0) / KB,
    budget: budgetFor(route),
  }))
  .sort((a, b) => b.kb - a.kb);

const over = rows.filter((row) => row.kb > row.budget);
const pad = (value, width) => String(value).padEnd(width);

console.log(`${pad('маршрут', 34)}${pad('JS gzip', 12)}бюджет`);
for (const row of rows.slice(0, 15)) {
  const mark = row.kb > row.budget ? '✗' : ' ';
  console.log(`${mark} ${pad(row.route, 32)}${pad(`${row.kb.toFixed(1)} КБ`, 12)}${row.budget} КБ`);
}

if (over.length > 0) {
  console.error(`\nperf-budget: ${over.length} маршрут(ів) перевищує бюджет`);
  process.exit(1);
}
console.log(`\nperf-budget: ${rows.length} маршрутів у межах бюджету`);
