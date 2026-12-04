// Шрифти: мінімальний робочий набір Fixel для web/admin (brand/fade_01_kit/fonts).
// @font-face генерується з токенів сімейств; файли копіюються в dist/fonts.

import { tokenValue } from './token-path.mjs';

const WEIGHT_NAMES = {
  400: 'Regular',
  500: 'Medium',
  600: 'SemiBold',
  700: 'Bold',
  800: 'ExtraBold',
};

export const renderFonts = (tokens) => {
  // Без typography (старіші копії/часткові мерджі) fonts.css лишається без
  // @font-face, а не валить весь build.
  const webFonts = [
    { key: 'display', file: 'FixelDisplay', weights: [600, 700, 800] },
    { key: 'text', file: 'FixelText', weights: [400, 500, 600] },
  ]
    .map((font) => ({ ...font, family: tokenValue(tokens, `typography.fontFamily.${font.key}`) }))
    .filter((font) => typeof font.family === 'string');

  const fontFiles = [];
  const fontFaces = [];
  for (const { family, file, weights } of webFonts) {
    for (const weight of weights) {
      fontFiles.push(`${file}-${WEIGHT_NAMES[weight]}.woff2`);
      fontFaces.push(
        `@font-face {\n  font-family: '${family}';\n  src: url('fonts/${file}-${WEIGHT_NAMES[weight]}.woff2') format('woff2');\n  font-weight: ${weight};\n  font-style: normal;\n  font-display: swap;\n}`
      );
    }
  }

  const familyList = webFonts.map((f) => `${f.family} ${f.weights.join('/')}`).join(' + ');
  const familiesNote = familyList
    ? `Мінімальний робочий набір T-004: ${familyList}.`
    : 'Секція typography.fontFamily відсутня в tokens.json — @font-face не згенеровано.';

  const fontsCss = `/* === ЗГЕНЕРОВАНО build.mjs — шрифти Fixel (див. packages/design-tokens/fonts) ===
   ${familiesNote}
   Повний набір і ліцензія: brand/fade_01_kit/fonts (free for commercial use, MacPaw/AlfaBravo).
   Підключення: import '@fade/design-tokens/fonts' у кореневому layout.
*/\n${fontFaces.join('\n\n')}\n`;

  return { fontFiles, fontsCss };
};
