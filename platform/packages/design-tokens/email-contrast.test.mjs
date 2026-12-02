// Email-шар (T-4611a): пари контрасту листів і системний стек шрифтів.
// Тест тримає гейт `contrast.mjs` чесним: якщо хтось посвітлить текст або
// підкладе бренд-шрифт у листи, тут падає конкретна пара, а не «на око».
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  contrast,
  emailContrastFailures,
  emailContrastPairs,
  emailFontStackProblems,
} from './email-contrast.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const tokens = JSON.parse(readFileSync(join(root, 'tokens.json'), 'utf8'));

const clone = () => JSON.parse(JSON.stringify(tokens));

test('кожен текст листа тримає 4.5:1 і на Paper, і на білій картці', () => {
  const pairs = emailContrastPairs(tokens);
  const textPairs = pairs.filter((p) => p.name.includes('text.') || p.name.includes('CTA'));
  assert.equal(textPairs.length, 5);
  for (const pair of textPairs) {
    const ratio = contrast(pair.fg, pair.bg);
    assert.ok(ratio >= 4.5, `${pair.name} = ${ratio.toFixed(2)}:1`);
  }
});

test('межі листа тримають 3:1 на обох тлах', () => {
  const borders = emailContrastPairs(tokens).filter((p) => p.name.includes('border'));
  assert.equal(borders.length, 2);
  for (const pair of borders) {
    assert.ok(contrast(pair.fg, pair.bg) >= 3, pair.name);
  }
});

test('реальні токени проходять гейт без жодної проваленої пари', () => {
  assert.deepEqual(emailContrastFailures(tokens), []);
});

test('посвітлений текст на картці валить гейт — пари не декоративні', () => {
  const broken = clone();
  broken.email.text.secondary.value = '#CFCFCF';
  const failed = emailContrastFailures(broken).map((p) => p.name);
  assert.ok(
    failed.includes('email.text.secondary / email.surface'),
    `очікували провал пари на картці, отримали ${JSON.stringify(failed)}`
  );
  assert.ok(
    failed.includes('email.text.secondary / email.bg'),
    'текст мусить мірятися і на тлі листа'
  );
});

test('email.fontStack — системний стек без Fixel і без webfont', () => {
  assert.deepEqual(emailFontStackProblems(tokens), []);
});

test('гейт ловить Fixel у fontStack', () => {
  const broken = clone();
  broken.email.fontStack.value = "'Fixel Text', Arial, sans-serif";
  assert.deepEqual(emailFontStackProblems(broken), ['email.fontStack містить Fixel']);
});

test('гейт ловить webfont у fontStack', () => {
  const broken = clone();
  broken.email.fontStack.value = "url(https://fade.com.ua/fixel.woff2) Arial";
  assert.ok(emailFontStackProblems(broken).includes('email.fontStack тягне webfont'));
});
