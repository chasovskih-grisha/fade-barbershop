#!/usr/bin/env node
// Копі-лінт (T-4616): дешевий статичний гейт на мікрокопірайт у web-застосунку.
// Перевіряє лише те, що справді можна визначити без помилок: заборонені
// формулювання, англійські рядки в українському інтерфейсі й типографіку.
// Запуск: npm run copy:lint (з platform/apps/web).

import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, extname } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const srcDir = join(root, 'src');

// Заборонені формулювання: помилки, що вже траплялися, і канцелярит.
const BANNED = [
  { pattern: /Не вдалося завантажить/g, message: '«завантажить» → «завантажити»' },
  { pattern: /невірно введений/g, message: '«невірно введений» → «перевірте, будь ласка»' },
  { pattern: /Здійснити запис/g, message: '«Здійснити запис» → «Записатися»' },
];

// Англійські заготовки, які не мають потрапляти в український UI.
const ENGLISH_UI = [
  'Loading...',
  'Please try again',
  'Something went wrong',
  'Back to',
  'Save changes',
  'No results',
];

const files = [];
function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '__tests__' || entry.name === '__snapshots__') continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path);
    else if (['.tsx', '.ts'].includes(extname(entry.name))) files.push(path);
  }
}
walk(srcDir);

const problems = [];
for (const file of files) {
  const source = readFileSync(file, 'utf8');
  const rel = relative(root, file);
  const lines = source.split('\n');
  lines.forEach((line, index) => {
    for (const { pattern, message } of BANNED) {
      if (pattern.test(line)) problems.push(`${rel}:${index + 1} ${message}`);
    }
    for (const phrase of ENGLISH_UI) {
      if (line.includes(phrase)) {
        problems.push(`${rel}:${index + 1} англійський рядок у UI: «${phrase}»`);
      }
    }
    // Три крапки замість типографського трикраппя в текстовому вузлі.
    if (/>[^<>{}]*\.\.\.[^<>{}]*</.test(line)) {
      problems.push(`${rel}:${index + 1} «...» → «…»`);
    }
  });
}

if (problems.length > 0) {
  console.error(`copy-lint: ${problems.length} зауваг`);
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}
console.log(`copy-lint: ${files.length} файлів без зауваг`);
