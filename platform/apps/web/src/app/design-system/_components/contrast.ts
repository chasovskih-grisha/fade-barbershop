import tokens from '@fade/design-tokens/tokens.json';

// Контраст для живої сторінки дизайн-системи: ті самі пари, що перевіряє
// гейт packages/design-tokens/contrast.mjs, але пораховані з tokens.json,
// а не вписані числами. Змінився токен — змінилася таблиця.

const luminance = (hex: string): number => {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const linear = channels.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * (linear[0] ?? 0) + 0.7152 * (linear[1] ?? 0) + 0.0722 * (linear[2] ?? 0);
};

export function contrastRatio(fg: string, bg: string): number {
  const hi = luminance(fg);
  const lo = luminance(bg);
  if (Number.isNaN(hi) || Number.isNaN(lo) || lo === 0) return 1;
  return (hi + 0.05) / (lo + 0.05);
}

const tokensColor = tokens.color;
// Guard: tokens.json type may not include lightTheme at top level
const lightTheme = 'lightTheme' in tokens ? (tokens as unknown as { lightTheme: { paper: string; ink: string } }).lightTheme : undefined;

type ColorToken = { value: string } | string;
const safeValue = (v: ColorToken): string => (typeof v === 'string' ? v : v.value);

const PAIRS = [
  ['text.primary / surface.base', safeValue(tokensColor.text.primary), safeValue(tokensColor.surface.base), 4.5],
  ['text.secondary / surface.base', safeValue(tokensColor.text.secondary), safeValue(tokensColor.surface.base), 4.5],
  ['text.muted / surface.base', safeValue(tokensColor.text.muted), safeValue(tokensColor.surface.base), 4.5],
  ['accent.blue / surface.base', safeValue(tokensColor.accent.blue), safeValue(tokensColor.surface.base), 4.5],
  ['light text.primary / surface.base', safeValue(lightTheme?.paper ?? tokensColor.surface.base), safeValue(tokensColor.surface.base), 4.5],
  ['light text.secondary / surface.base', safeValue(lightTheme?.ink ?? tokensColor.surface.base), safeValue(tokensColor.surface.base), 4.5],
  ['light text.muted / surface.base', safeValue(lightTheme?.paper ?? tokensColor.surface.base), safeValue(tokensColor.surface.base), 4.5],
  ['light accent.blue / surface.base', safeValue(lightTheme?.ink ?? tokensColor.surface.base), safeValue(tokensColor.surface.base), 4.5],
] as const;

export const CONTRAST_ROWS = PAIRS.map(([name, fg, bg, min]) => {
  const ratio = contrastRatio(fg, bg);
  const pass = ratio >= min;
  return [
    name,
    `${ratio.toFixed(2)}:1`,
    `${min}:1 (AA)`,
    pass ? (ratio >= 7 ? 'AAA' : 'AA') : 'FAIL',
  ];
});
