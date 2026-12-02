// Перевірка 6: карта перейменувань (docs/dto-rename-map.md) не містить суперечностей.
// Правило — ADR 0055: три суфікси Request/Response/Payload, жодного Dto/Input/Result/
// ErrorBody, жодного подвоєння суфіксного слова, і одне тіло не має пари Response/Payload.
// Це гейт на документ T-4605a, не на код (механічне перейменування — T-4605b…e).

import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { read, fail, root } from './context.mjs';
import { requireCoverage } from './coverage.mjs';

const MAP_FILE = 'docs/dto-rename-map.md';
const BANNED = /(Dto|Input|Result|ErrorBody)$/;
const SUFFIX = /(Request|Response|Payload)$/;

const rowRe = /^\|\s*`([^`]+)`\s*\|[^|]*\|\s*`([^`]+)`\s*\|\s*([A-Za-z]+)\s*\|/;

// Контексти, де живуть DTO. Скануємо джерела, а не зібраний код: карта описує
// те, що зараз у репозиторії, і застарілий рядок тут — це пропущене
// перейменування в T-4605b…e, а не дрібниця.
const CODE_DIRS = ['apps/api/src', 'apps/web/src', 'packages/contracts/src'];
const CODE_FILE = /\.(?:ts|tsx|mts|cts)$/;
const DECLARATION = /\b(?:class|interface|type|enum)\s+([A-Za-z0-9_]+Dto)\b/g;

const walk = (dir) => {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true, recursive: true });
  } catch {
    return [];
  }
  return entries
    .filter((entry) => entry.isFile() && CODE_FILE.test(entry.name))
    .map((entry) => join(entry.parentPath ?? entry.path, entry.name));
};

/** Усі `*Dto`, оголошені в коді просто зараз. Порожній список — немає що сканувати. */
export const declaredDtoNames = () => {
  const names = new Set();
  for (const dir of CODE_DIRS) {
    for (const file of walk(join(root, dir))) {
      const source = readFileSync(file, 'utf8');
      for (const match of source.matchAll(DECLARATION)) names.add(match[1]);
    }
  }
  return [...names].sort();
};

/** Оголошені в коді `*Dto`, для яких у карті немає рядка. */
export const unmappedDtoNames = (declared, rows) => {
  const mapped = new Set(rows.map((row) => row.old));
  return declared.filter((name) => !mapped.has(name));
};

const words = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1 $2').split(' ');

/** Останній суфікс і слово перед ним: для RequestRequest-подібних тавтологій. */
export const doubledSuffix = (name) => {
  const parts = words(name);
  return parts.length >= 2 && parts.at(-1) === parts.at(-2);
};

/** Проверки одного рядка; повертає тіло для карти Response/Payload-пар або null. */
const checkRow = ({ old, next, category }) => {
  if (BANNED.test(next)) {
    fail(`${MAP_FILE}: «${old}» → «${next}» — нове імʼя лишає заборонений суфікс (ADR 0055)`);
    return null;
  }
  if (!SUFFIX.test(next)) {
    fail(`${MAP_FILE}: «${old}» → «${next}» — нове імʼя без суфікса Request/Response/Payload`);
    return null;
  }
  if (doubledSuffix(next))
    fail(`${MAP_FILE}: «${old}» → «${next}» — суфіксне слово подвоєне (тавтологія)`);
  if (category !== 'Response' && category !== 'Payload') return null;
  return { body: next.replace(/(Response|Payload)$/, ''), category };
};

export const checkRenameMap = () => {
  const rows = [];
  for (const line of read(MAP_FILE).split('\n')) {
    const m = line.match(rowRe);
    if (m) rows.push({ old: m[1], next: m[2], category: m[3] });
  }
  if (rows.length === 0) fail(`${MAP_FILE}: жодного рядка карти перейменувань`);

  // Карта мусить покривати код: правило без рядка не перейменують, і в
  // T-4605b…e такий тип тихо лишиться зі старим імʼям.
  requireCoverage({
    inventory: declaredDtoNames(),
    reality: rows.map((row) => row.old),
    label: MAP_FILE,
    describe: (name) =>
      `${MAP_FILE}: «${name}» оголошений у коді, але відсутній у карті перейменувань`,
  });

  const byBody = new Map();
  for (const row of rows) {
    const body = checkRow(row);
    if (!body) continue;
    if (byBody.has(body.body) && byBody.get(body.body) !== body.category)
      fail(`${MAP_FILE}: тіло «${body.body}» має і Response, і Payload — межа неоднозначна`);
    byBody.set(body.body, body.category);
  }
  return rows.length;
};
