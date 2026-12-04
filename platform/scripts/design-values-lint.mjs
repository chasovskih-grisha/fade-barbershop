#!/usr/bin/env node
// Гейт «одна шкала»: продукти не пишуть власних значень там, де є токен —
// hex-кольори, сирі тривалості руху, стандартні Tailwind-тіні. Класи-гейт
// (theme-class-lint) ловить лише те, чого немає в CSS; цей — те, що існує,
// але обходить систему.
//
// Історичні місця зафіксовані в scripts/design-values-baseline.json як стеля:
// нові порушення падають, наявні можна лише зменшувати. Оновити стелю після
// свідомого скорочення: node scripts/design-values-lint.mjs --update
//
// Запуск: node scripts/design-values-lint.mjs (з кореня репозиторію)

import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const BASELINE = join(ROOT, 'scripts/design-values-baseline.json');
const ROOTS = ['apps/web/src', 'apps/admin/src', 'packages/ui/src'];
const UPDATE = process.argv.includes('--update');

const RULES = {
  hex: /#[0-9a-fA-F]{3,8}\b/,
  duration: /\bduration-[0-9]+\b/,
  ease: /\bease-(?:linear|in|out|in-out)\b/,
  shadow: /\bshadow-(?:sm|md|lg|xl|2xl|inner)\b/,
};

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '__tests__' || entry.name === '__snapshots__' || entry.name === 'node_modules') {
      continue;
    }
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(path));
    else if (/\.(tsx|ts)$/.test(entry.name)) out.push(path);
  }
  return out;
}

const current = {};
for (const root of ROOTS) {
  for (const file of walk(join(ROOT, root))) {
    const rel = relative(ROOT, file);
    for (const [rule, pattern] of Object.entries(RULES)) {
      const hits = readFileSync(file, 'utf8').match(new RegExp(pattern.source, 'g'));
      if (!hits) continue;
      current[rule] ??= {};
      current[rule][rel] = (current[rule][rel] ?? 0) + hits.length;
    }
  }
}

if (UPDATE) {
  writeFileSync(BASELINE, JSON.stringify(current, null, 2) + '\n');
  const total = Object.values(current).reduce(
    (sum, files) => sum + Object.values(files).reduce((s, n) => s + n, 0),
    0
  );
  console.log(`design-values-lint: стелю оновлено (${total} історичних значень)`);
  process.exit(0);
}

const baseline = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, 'utf8')) : {};
const regressions = [];

for (const [rule, files] of Object.entries(current)) {
  for (const [file, count] of Object.entries(files)) {
    const allowed = baseline[rule]?.[file] ?? 0;
    if (count > allowed) regressions.push(`${rule}: ${file} (${count} > ${allowed})`);
  }
}

if (regressions.length > 0) {
  console.error(`design-values-lint: ${regressions.length} нових значень поза шкалою`);
  for (const line of regressions.slice(0, 25)) console.error(`  ${line}`);
  if (regressions.length > 25) console.error(`  … і ще ${regressions.length - 25}`);
  console.error('Використай токен або, якщо це свідомий виняток, онови стелю з --update.');
  process.exit(1);
}

const total = Object.values(baseline).reduce(
  (sum, files) => sum + Object.values(files).reduce((s, n) => s + n, 0),
  0
);
console.log(`design-values-lint: нових значень поза шкалою немає (стеля — ${total})`);
