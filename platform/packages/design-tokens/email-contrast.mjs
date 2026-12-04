// Email-шар (T-4611a): пари контрасту для листів як окремий модуль, щоб гейт
// `contrast.mjs` і тест `email-contrast.test.mjs` міряли одні й ті самі пари.
// Лист має два тла: `email.bg` (Paper) і `email.surface` (біла картка), тому
// текст перевіряється на обох — на картці він стоїть у більшості листів.

export const TEXT_MIN = 4.5;
export const BORDER_MIN = 3;

/** WCAG 2.1 relative luminance 0..1 для `#RRGGBB`. */
export function luminance(hex) {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = channels.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * Пари контрасту email-шару: `[{ name, fg, bg, min }]`.
 * Текст ≥ 4.5:1 на обох тлах, межі ≥ 3:1, CTA — текст на суцільному акценті.
 */
export function emailContrastPairs(tokens) {
  // email — необов'язкова секція: без неї пари просто не створюються
  // (fg/bg = undefined відфільтровує споживач), замість падіння build/verify.
  const e = tokens.email ?? {};
  const pair = (name, fg, bg, min) => ({ name, fg, bg, min });
  return [
    pair('email.text.primary / email.bg', e.text?.primary?.value, e.bg?.value, TEXT_MIN),
    pair('email.text.secondary / email.bg', e.text?.secondary?.value, e.bg?.value, TEXT_MIN),
    pair('email.text.primary / email.surface', e.text?.primary?.value, e.surface?.value, TEXT_MIN),
    pair('email.text.secondary / email.surface', e.text?.secondary?.value, e.surface?.value, TEXT_MIN),
    pair('email.border / email.bg', e.border?.value, e.bg?.value, BORDER_MIN),
    pair('email.border / email.surface', e.border?.value, e.surface?.value, BORDER_MIN),
    pair(
      'email.accent.onSolid / email.accent.solid (CTA)',
      e.accent?.onSolid?.value,
      e.accent?.solid?.value,
      TEXT_MIN
    ),
  ];
}

/** Пара має обидва кольори — інакше міряти нічого. */
export const isCompletePair = (p) => typeof p.fg === 'string' && typeof p.bg === 'string';

/** Пари, що не дотягнули до свого мінімуму — порожній масив = гейт зелений. */
export function emailContrastFailures(tokens) {
  return emailContrastPairs(tokens)
    .filter(isCompletePair)
    .filter((p) => contrast(p.fg, p.bg) < p.min);
}

/** Системний стек листів: жодного бренд-шрифту, лише фолбеки клієнта пошти. */
export function emailFontStackProblems(tokens) {
  const value = tokens.email?.fontStack?.value ?? '';
  const problems = [];
  if (!value) problems.push('email.fontStack відсутній');
  if (/fixel/i.test(value)) problems.push('email.fontStack містить Fixel');
  if (/@font-face|url\(/i.test(value)) problems.push('email.fontStack тягне webfont');
  if (!/-apple-system|BlinkMacSystemFont|Arial|Helvetica/i.test(value)) {
    problems.push('email.fontStack не системний стек');
  }
  return problems;
}
