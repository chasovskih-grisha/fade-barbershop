#!/usr/bin/env node
// Гейт класів теми: будь-який Tailwind-клас, якого немає в згенерованому CSS,
// мовчки нічого не робить (`shadow-subtle` до шкали тіней, `duration-normal`
// до transitionDuration). Скрипт збирає класи з className-рядків і звіряє їх із
// зібраним CSS. Потрібен попередній `next build` у застосунку.
//
// Запуск з каталогу застосунку: node <repo>/packages/design-tokens/scripts/theme-class-lint.mjs

import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { basename, join, relative } from 'node:path';

const root = process.cwd();
const app = basename(root);
const srcDir = join(root, 'src');
const cssDir = join(root, '.next/static/css');

if (!existsSync(cssDir)) {
  console.error('theme-class-lint: немає .next/static/css — спершу `npm run build`');
  process.exit(1);
}

const css = readdirSync(cssDir)
  .filter((file) => file.endsWith('.css'))
  .map((file) => readFileSync(join(cssDir, file), 'utf8'))
  .join('\n');

// Префікси, які мають приходити з теми. Усе інше (flex, grid, px-4) — ядро
// Tailwind або не тема, тож не перевіряємо: сигнал тут лише про токени.
const THEME_PREFIX =
  /^(?:[a-z0-9-]+:)*(?:bg|text|border|shadow|rounded|ring|fill|stroke|duration|ease|animate)-/;

// Класи без значення після префікса або з довільним значенням не перевіряємо.
const SKIP = (token) =>
  token.includes('[') ||
  token.includes('${') ||
  token.startsWith('!') ||
  token.endsWith('-') ||
  token === 'border' ||
  token === 'rounded' ||
  token === 'shadow';

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '__tests__' || entry.name === '__snapshots__') continue;
    if (/\.(test|spec)\.[tj]sx?$/.test(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(path));
    else if (/\.(tsx|ts)$/.test(entry.name)) out.push(path);
  }
  return out;
}

const occurrences = new Map();
for (const file of walk(srcDir)) {
  const lines = readFileSync(file, 'utf8').split('\n');
  lines.forEach((line, index) => {
    // Рядкові літерали — і className="…", і аргументи cn('…').
    for (const match of line.matchAll(/(['"`])((?:\\.|(?!\1).)*)\1/g)) {
      // Вирази в шаблонних рядках — не класи; розділювачі лишають по собі
      // лапки й дужки, тож токен ще треба обчистити.
      const content = match[2].replace(/\$\{[^}]*\}/g, ' ');
      for (const raw of content.split(/\s+/)) {
        const token = raw.replace(/^[^\w[]+/, '').replace(/[^\w\]\/)-]+$/, '');
        if (!token || /[{}'"`,;()]/.test(token)) continue;
        if (!THEME_PREFIX.test(token) || SKIP(token)) continue;
        const key = `${relative(root, file)}:${index + 1}`;
        if (!occurrences.has(token)) occurrences.set(token, new Set());
        occurrences.get(token).add(key);
      }
    }
  });
}

// Класи саме із селекторів: `.text-danger` не має задовольняти `text-dangerText`.
// Екрановані CSS-імена (`md\:text-h4`, `bg-accent\/40`) розекрановуємо до токенів.
const cssClasses = new Set(
  [...css.matchAll(/\.((?:\\.|[^\s:.,>+~(){}])+)/g)].map((match) =>
    match[1].replace(/\\(.)/g, '$1')
  )
);

const generated = (token) => cssClasses.has(token);

const missing = [...occurrences.entries()].filter(([token]) => !generated(token));

if (missing.length > 0) {
  const total = missing.reduce((sum, [, where]) => sum + where.size, 0);
  console.error(`theme-class-lint (${app}): ${missing.length} клас(ів) без CSS (${total} місць)`);
  for (const [token, where] of missing.slice(0, 25)) {
    console.error(`  ${token} — ${[...where].slice(0, 3).join(', ')}${where.size > 3 ? ' …' : ''}`);
  }
  if (missing.length > 25) console.error(`  … і ще ${missing.length - 25}`);
  process.exit(1);
}

console.log(`theme-class-lint (${app}): ${occurrences.size} тематичних класів, усі мають CSS`);
