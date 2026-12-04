// Генерація tokens/alias-map.json — застаріле ім'я токена → канонічний шлях.
// Аліас потрапляє в мапу лише тоді, коли обидва шляхи існують у tokens.json
// і мають однакове значення. Розбіжність — помилка генерації (гейт), а не
// тихо застаріла мапа.

import { readToken, tokenValue } from './token-path.mjs';

// Кожен запис підтверджений коментарем у tokens.json («alias for …»,
// «= lightTheme.paper» тощо). Нові аліаси — лише разом з оновленням tokens.json.
const ALIASES = [
  ['color.text.textFg', 'color.text.primary'],
  ['color.text.textFgSecondary', 'color.text.secondary'],
  ['color.text.textFgMuted', 'color.text.muted'],
  ['color.border.input', 'color.border.default'],
  ['color.border.card', 'color.border.default'],
  ['color.border.micro', 'color.border.default'],
  ['color.border.pill', 'color.border.strong'],
  ['email.bg', 'color.lightTheme.paper'],
  ['email.text.primary', 'color.lightTheme.ink'],
];

// Секції, яких може не бути в частковому tokens.json. Якщо секція відсутня,
// аліас із неї не застосовується (пропускаємо), але якщо секція є, а токена
// в ній немає — це справжня розбіжність і далі падаємо гейтом.
const OPTIONAL_ROOTS = ['email', 'color.lightTheme'];

const inMissingOptionalSection = (tokens, path) => {
  const root = OPTIONAL_ROOTS.find((r) => path === r || path.startsWith(`${r}.`));
  return root ? readToken(tokens, root) == null : false;
};

export const renderAliasMap = (tokens) => {
  const aliases = {};
  const skipped = [];

  for (const [legacy, canonical] of ALIASES) {
    if (inMissingOptionalSection(tokens, legacy) || inMissingOptionalSection(tokens, canonical)) {
      skipped.push(legacy);
      continue;
    }

    const legacyValue = tokenValue(tokens, legacy);
    const canonicalValue = tokenValue(tokens, canonical);

    if (legacyValue === undefined) {
      throw new Error(`design-tokens: alias-map — немає токена «${legacy}» у tokens.json`);
    }
    if (canonicalValue === undefined) {
      throw new Error(`design-tokens: alias-map — немає токена «${canonical}» у tokens.json`);
    }
    if (legacyValue !== canonicalValue) {
      throw new Error(
        `design-tokens: alias-map — «${legacy}» (${legacyValue}) розійшовся з «${canonical}» (${canonicalValue})`
      );
    }

    aliases[legacy] = { canonical, value: legacyValue };
  }

  const json = JSON.stringify(
    {
      $comment:
        'ЗГЕНЕРОВАНО з tokens.json (build.mjs) — НЕ РЕДАГУВАТИ. Застаріле ім\'я токена → канонічний шлях.',
      aliases,
      ...(skipped.length > 0 ? { $skipped: skipped } : {}),
    },
    null,
    2
  );

  const dts = `// ЗГЕНЕРОВАНО з tokens.json (build.mjs) — НЕ РЕДАГУВАТИ.
export declare const aliasMap: Readonly<
  Record<string, { canonical: string; value: string }>
>;

export default aliasMap;
`;

  return { json: `${json}\n`, dts };
};
