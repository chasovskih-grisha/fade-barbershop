import tokens from '@fade/design-tokens/tokens.json';

// Ті самі пари, що гейт packages/design-tokens/contrast.mjs: нічний текст і
// межі, інверсія CTA, світла тема на Paper. Числа рахуються з tokens.json.

const luminance = (hex: string): number => {
  const channels = [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255);
  const linear = channels.map((channel) =>
    channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  );
  return 0.2126 * (linear[0] ?? 0) + 0.7152 * (linear[1] ?? 0) + 0.0722 * (linear[2] ?? 0);
};

export function contrastRatio(fg: string, bg: string): number {
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((a, b) => b - a);
  if (hi === undefined || lo === undefined || Number.isNaN(hi) || Number.isNaN(lo)) return 1;
  return (hi + 0.05) / (lo + 0.05);
}

type Pair = { name: string; fg: string; bg: string; min: number };

const night = tokens.color;
const paper = tokens.color.lightTheme;

const PAIRS: Pair[] = [
  { name: 'text.primary / surface.base', fg: night.text.primary.value, bg: night.surface.base.value, min: 4.5 },
  { name: 'text.secondary / surface.base', fg: night.text.secondary.value, bg: night.surface.base.value, min: 4.5 },
  { name: 'text.muted / surface.base', fg: night.text.muted.value, bg: night.surface.base.value, min: 4.5 },
  { name: 'accent.blue / surface.base', fg: night.accent.blue.value, bg: night.surface.base.value, min: 4.5 },
  { name: 'CTA ink / bone', fg: night.accent.onSolid.value, bg: night.accent.solid.value, min: 4.5 },
  { name: 'border.default / surface.base', fg: night.border.default.value, bg: night.surface.base.value, min: 3 },
  { name: 'border.default / surface.raised', fg: night.border.default.value, bg: night.surface.raised.value, min: 3 },
  { name: 'border.strong / surface.base', fg: night.border.strong.value, bg: night.surface.base.value, min: 3 },
  { name: 'light text.primary / paper', fg: paper.text.primary.value, bg: paper.surface.base.value, min: 4.5 },
  { name: 'light text.secondary / paper', fg: paper.text.secondary.value, bg: paper.surface.base.value, min: 4.5 },
  { name: 'light text.muted / paper', fg: paper.text.muted.value, bg: paper.surface.base.value, min: 4.5 },
  { name: 'light accent.blue / paper', fg: paper.accent.blue.value, bg: paper.surface.base.value, min: 4.5 },
];

const grade = (ratio: number, min: number) => {
  if (ratio < min) return 'FAIL';
  return ratio >= 7 ? 'AAA' : 'AA';
};

export const CONTRAST_ROWS = PAIRS.map((pair) => {
  const ratio = contrastRatio(pair.fg, pair.bg);
  return [pair.name, `${ratio.toFixed(2)}:1`, `${pair.min}:1`, grade(ratio, pair.min)];
});
