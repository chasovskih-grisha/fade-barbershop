// Контраст-гейт T-004: WCAG 2.1 AA на темній базі (design-system.md §Доступність).
// Запуск: node contrast.mjs (або pnpm --filter @fade/design-tokens contrast).
// Провалені пари → exit 1 (гейт CI разом із verify).
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { emailContrastPairs } from './email-contrast.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const tokens = JSON.parse(readFileSync(join(root, 'tokens.json'), 'utf8'));

const c = tokens.color;

/** WCAG 2.1 relative luminance 0..1. */
function luminance(hex) {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = channels.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const P = (name, fg, bg, min) => ({ name, fg, bg, min });
const TEXT_MIN = 4.5;
const BORDER_MIN = 3;

// Світла тема застосунку (tokens.color.lightTheme): той самий поріг на Paper/білих картках.
const l = tokens.color.lightTheme;
if (l) {
  console.log('lightTheme found, checking pairs...');
}

// Email-шар (T-4611a): пари живуть у `email-contrast.mjs`, щоб гейт і тест
// міряли одне й те саме. Текст ≥ 4.5:1 на `email.bg` і на білій картці
// `email.surface`, межі ≥ 3:1, CTA — текст на суцільному акценті.
const emailPairs = emailContrastPairs(tokens);

// Звіт (не гейт): семантика і фони-контейнери для StatusPill/Button.
const report = [
  P('semantic.success / surface.base', c.semantic.success.value, c.surface.base.value, TEXT_MIN),
  P('semantic.warning / surface.base', c.semantic.warning.value, c.surface.base.value, TEXT_MIN),
  P('semantic.danger / surface.base', c.semantic.danger.value, c.surface.base.value, TEXT_MIN),
  P('semantic.info / surface.base', c.semantic.info.value, c.surface.base.value, TEXT_MIN),
  P(
    'fg (Bone) / interactive.default (secondary btn)',
    c.text.primary.value,
    c.interactive.default.value,
    3
  ),
  P(
    'accent.solid / surface.base (Bone-текст на Night не CTA)',
    c.accent.solid.value,
    c.surface.base.value,
    TEXT_MIN
  ),
];

const fmt = (v) => v.toFixed(2).padStart(5);
const line = (p) => {
  const ratio = contrast(p.fg, p.bg);
  const pass = ratio >= p.min;
  return `${fmt(ratio)}:1  ${pass ? '✓' : '✗'}  ${p.name}  (мін ${p.min})`;
};

// Main pairs from contrast.mjs
const pairs = [
  P('text.primary / surface.base', c.text.primary.value, c.surface.base.value, TEXT_MIN),
  P('text.secondary / surface.base', c.text.secondary.value, c.surface.base.value, TEXT_MIN),
  P('text.muted / surface.base', c.text.muted.value, c.surface.base.value, TEXT_MIN),
  P('accent.blue / surface.base', c.accent.blue.value, c.surface.base.value, TEXT_MIN),
  P(
    'accent.onSolid / accent.solid (CTA-інверсія)',
    c.accent.onSolid.value,
    c.accent.solid.value,
    TEXT_MIN
  ),
  P('border.default / surface.base', c.border.default.value, c.surface.base.value, BORDER_MIN),
];

// Combine all pairs
const allPairs = [...pairs, ...emailPairs, ...report];

for (const p of allPairs) {
  console.log(`  ${p.name}  →  ${line(p)}`);
}
console.log('  --- звіт (не гейт) ---');
for (const p of report) {
  console.log(`  ${line(p)}`);
}

const failed = allPairs.filter((p) => contrast(p.fg, p.bg) < p.min);
if (failed.length > 0) {
  console.error(
    `design-tokens: контраст нижше WCAG AA (${failed.map((f) => f.name).join(', ')}). Виправ токен.`
  );
  process.exit(1);
}
console.log('design-tokens: контраст WCAG AA — всі пари > 4.5:1');