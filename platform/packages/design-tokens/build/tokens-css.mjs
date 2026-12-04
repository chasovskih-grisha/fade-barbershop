// Генерація dist/tokens.css: CSS-змінні з tokens.json (кольори, радіуси,
// spacing, типографіка) + світла тема .theme-paper (друк/email/документи).

import { leaves } from './token-path.mjs';

// Мініфікована копія для інлайну в <head>: коментарі/відступи не потрібні
// в HTML, але потрібні в dist/tokens.css для рев'ю та дизайн-системи.
export const minifyCss = (css) =>
  css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s+|\s+$/gm, '').replace(/\n{2,}/g, '\n');

export const renderTokensCss = (tokens) => {
  let out = `/* === ЗГЕНЕРОВАНО з tokens.json — НЕ РЕДАГУВАТИ ===
   Джерело: packages/design-tokens/tokens.json
   Специфікація: development/platform/docs/design-system.md
   Регенерація: pnpm --filter @fade/design-tokens build
*/
:root {
`;

  const lines = [];

  // — Кольори: lightTheme має вкладені групи
  //   (lightTheme.surface.base → --color-lightTheme-surface-base).
  for (const [group, entries] of Object.entries(tokens.color ?? {})) {
    for (const [name, value, c] of leaves(entries, group)) lines.push([`color-${name}`, value, c]);
  }

  // — Радіуси (секція необов'язкова)
  for (const [key, tok] of Object.entries(tokens.radius ?? {})) {
    if (key === 'comment') continue;
    lines.push([`radius-${key}`, `${tok.value}px`, tok.comment]);
  }

  // — Spacing (секція необов'язкова)
  const spacingScale = tokens.spacing?.scale ?? [];
  spacingScale.forEach((px, i) => lines.push([`space-${i + 1}`, `${px}px`, null]));
  if (spacingScale[0] != null) lines.push(['space-base', `${spacingScale[0]}px`, 'база 4px']);

  // — Типографіка: сімейства і шкала. Секція необов'язкова: частковий
  //   tokens.json без typography не має валити build (--check і далі працюють).
  const typography = tokens.typography ?? {};
  for (const [key, tok] of Object.entries(typography.fontFamily ?? {})) {
    lines.push([`font-${key}`, `'${tok.value}', system-ui, sans-serif`, tok.comment]);
  }
  for (const [key, tok] of Object.entries(typography.fontSize ?? {})) {
    lines.push([`font-size-${key}`, `${tok.value}px`, tok.comment]);
  }

  // — Email-шар (T-4611a): світла тема Paper/Ink для листів. Кольори/шрифт/
  //   розміри фіксуються токеном, щоб шаблони не мали власних hex. Вкладені
  //   ключі (text.primary, accent.solid, fontSize.body) → `--email-text-primary`.
  for (const [name, value, c] of leaves(tokens.email)) {
    const isPx = name === 'radius' || name === 'spacing' || name.startsWith('fontSize');
    lines.push([`email-${name}`, isPx ? `${value}px` : value, c]);
  }

  const comment = (c) => (c ? ` /* ${c} */` : '');
  for (const [name, value, c] of lines) {
    out += `  --${name}: ${value};${comment(c)}\n`;
  }

  // — Мапа статусів візиту → тон StatusPill (кастомні властивості не потрібні:
  //    мапа споживається JS-компонентом; тут лише документація конвенції)
  out += `}\n`;

  // — Світла тема (data-theme="light"): усі групи lightTheme, крім paper/ink
  //   (вони — лише алиаси базової поверхні й тексту для друку/email).
  //   Джерело правди — tokens.json; globals.css жодних hex не тримає.
  const light = tokens.color?.lightTheme ?? {};
  // paper/ink — не окремі змінні світлої теми: вони лише джерело .theme-paper.
  const { paper, ink, ...lightGroups } = light;
  const lightVars = leaves(lightGroups).map(([name, value, c]) => [`color-${name}`, value, c]);
  if (lightVars.length > 0) {
    out += `
/* Світла тема (data-theme="light") — ЗГЕНЕРОВАНО з tokens.color.lightTheme */
html[data-theme='light'] {
  color-scheme: light;
${lightVars.map(([name, value, c]) => `  --${name}: ${value};${comment(c)}`).join('\n')}
}
`;
  }

  // Додатковий експорт: світла тема як окремий scope (друк/email/документи).
  // Емітимо лише коли обидва кольори є — частковий tokens.json без lightTheme
  // не має валити build.
  if (paper?.value && ink?.value) {
    out += `
/* Світла тема: роздруківки, email, документи — не основні поверхні */
.theme-paper {
  --color-surface-base: ${paper.value};
  --color-text-primary: ${ink.value};
}
`;
  }

  return { css: out, varCount: lines.length + lightVars.length };
};
