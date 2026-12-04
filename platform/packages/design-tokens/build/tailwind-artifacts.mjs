// Споживачі: Tailwind (web/admin) вантажить CJS-пресет на CSS-змінних;
// NativeWind (mobile) лишає hex, бо React Native не читає var().

import { buildThemeJson } from './theme-extend.mjs';

const mix = (name) =>
  `color-mix(in srgb, var(${name}) calc(<alpha-value> * 100%), transparent)`;

/** Web/admin читають CSS-змінні, тож світла тема перекриває ті самі утиліти. NativeWind лишає hex. */
const cssVarColors = {
  surface: {
    base: mix('--color-surface-base'),
    raised: mix('--color-surface-raised'),
    sunken: mix('--color-surface-sunken'),
  },
  line: {
    DEFAULT: mix('--color-border-default'),
    strong: mix('--color-border-strong'),
    // Декоративний контур контейнерів (див. tokens-change-changelog).
    hairline: mix('--color-border-hairline'),
  },
  fg: {
    DEFAULT: mix('--color-text-primary'),
    secondary: mix('--color-text-secondary'),
    muted: mix('--color-text-muted'),
  },
  accent: {
    DEFAULT: mix('--color-accent-solid'),
    fg: mix('--color-accent-onSolid'),
    blue: mix('--color-accent-blue'),
  },
  interactive: {
    DEFAULT: mix('--color-interactive-default'),
    hover: mix('--color-interactive-hover'),
    active: mix('--color-interactive-active'),
  },
  semantic: {
    success: mix('--color-semantic-success'),
    warning: mix('--color-semantic-warning'),
    danger: mix('--color-semantic-danger'),
    info: mix('--color-semantic-info'),
  },
  paper: mix('--color-lightTheme-paper'),
  ink: mix('--color-lightTheme-ink'),
  border: mix('--color-border-default'),
  'border-strong': mix('--color-border-strong'),
};

export const renderTailwindArtifacts = (tokens) => {
  const themeJson = buildThemeJson(tokens);
  const webTheme = JSON.parse(themeJson);
  webTheme.colors = cssVarColors;
  const webJson = JSON.stringify(webTheme, null, 2);

  const twPreset = `// ЗГЕНЕРОВАНО з tokens.json — НЕ РЕДАГУВАТИ
// Tailwind preset: presets: [require('@fade/design-tokens/tailwind-preset.cjs')]
module.exports = { theme: { extend: ${webJson} } };
`;

  const twNativeWind = `// ЗГЕНЕРОВАНО з tokens.json — НЕ РЕДАГУВАТИ
// NativeWind theme: import theme from '@fade/design-tokens/nativewind-theme'
const theme = { extend: ${themeJson} };
export default { theme };
`;

  return { twPreset, twNativeWind };
};
