// ── Tailwind/NativeWind theme ────────────────────────────────────────────────
// Одне джерело: tokens.json → theme.extend, який споживають і Tailwind (web/admin),
// і NativeWind (mobile). Імена утиліт навмисно прагматичні (surface/line/fg/accent),
// щоб уникнути `text-text-primary`; мапу задокументовано в README пакета.

import { tokenValue } from './token-path.mjs';

// Друге ім'я класу для токена розміру шрифту: перехідний період екранів
// (display → text-display, h3 → text-h3), щоб не ламати наявний код.
const FONT_SIZE_ALIASES = {
  textBodyS: ['text-body-s'],
  textBodyXs: ['text-body-xs'],
  display: ['text-display'],
  h1: ['text-h1'],
  h2: ['text-h2'],
  h3: ['text-h3'],
  h4: ['text-h4'],
  body: ['text-body'],
  caption: ['text-caption'],
  textCaption: ['text-caption'],
};

export const buildThemeJson = (tokens) => {
  // Відсутня секція/ключ = undefined у theme.extend (Tailwind просто не матиме
  // цієї утиліти), а не TypeError під час build.
  const color = (group, key) => tokenValue(tokens, `color.${group}.${key}`);
  const typography = tokens.typography ?? {};
  // motion.duration/elevation — джерело утиліт `duration-*`/`shadow-*`:
  // без них код змушений писати сирі значення, які валить design-values-lint.
  const duration = tokens.motion?.duration ?? {};
  const elevation = tokens.motion?.elevation ?? {};

  const ms = (value) => (value == null ? undefined : `${value}ms`);

  const themeExtend = {
    text: {
      caption: color('text', 'caption'),
      body: color('text', 'body'),
      bodyLg: color('text', 'bodyLg'),
      h4: color('text', 'h4'),
      h3: color('text', 'h3'),
      h2: color('text', 'h2'),
      h1: color('text', 'h1'),
      display: color('text', 'display'),
      textCaption: color('text', 'textCaption'),
      textBodyS: color('text', 'textBodyS'),
      textBodyXs: color('text', 'textBodyXs'),
      textH5: color('text', 'textH5'),
      textH6: color('text', 'textH6'),
      danger: color('text', 'danger'),
      dangerHover: color('text', 'dangerHover'),
      dangerText: color('text', 'dangerText'),
      dangerHoverText: color('text', 'dangerHoverText'),
      textFg: color('text', 'textFg'),
      textFgSecondary: color('text', 'textFgSecondary'),
      textFgMuted: color('text', 'textFgMuted'),
    },
    colors: {
      surface: {
        base: color('surface', 'base'),
        raised: color('surface', 'raised'),
        sunken: color('surface', 'sunken'),
      },
      line: {
        DEFAULT: color('border', 'default'),
        strong: color('border', 'strong'),
        // Декоративні контури контейнерів: свідомо нижче 3:1, тому окремий
        // токен, а не послаблення border.default (він лишається для контролів).
        hairline: color('border', 'hairline'),
      },
      fg: {
        DEFAULT: color('text', 'primary'),
        secondary: color('text', 'secondary'),
        muted: color('text', 'muted'),
      },
      accent: {
        DEFAULT: color('accent', 'solid'),
        fg: color('accent', 'onSolid'),
        blue: color('accent', 'blue'),
      },
      interactive: {
        DEFAULT: color('interactive', 'default'),
        hover: color('interactive', 'hover'),
        active: color('interactive', 'active'),
      },
      semantic: {
        success: color('semantic', 'success'),
        warning: color('semantic', 'warning'),
        danger: color('semantic', 'danger'),
        info: color('semantic', 'info'),
      },
      paper: color('lightTheme', 'paper'),
      ink: color('lightTheme', 'ink'),
      border: color('border', 'default'),
      'border-strong': color('border', 'strong'),
    },
    borderRadius: {
      input: `${tokens.radius.input.value}px`,
      card: `${tokens.radius.card.value}px`,
      pill: `${tokens.radius.pill.value}px`,
      micro: `${tokens.radius.micro.value}px`,
      md: `${tokens.radius.radiusMd.value}px`,
      lg: `${tokens.radius.radiusLg.value}px`,
      full: `${tokens.radius.radiusFull.value}px`,
      t: `${tokens.radius.radiusT.value}px`,
    },
    // Контейнер контенту з tokens.grid.web.container (design-system.md §Сітка):
    // утиліта `max-w-container` — єдиний спосіб дістатися ширини контейнера з коду екрана.
    maxWidth: {
      container: `${tokens.grid.web.container}px`,
      app: `${tokens.grid.web.maxApp.value}px`,
      hero: `${tokens.grid.web.maxHero.value}px`,
      lg: `${tokens.grid.web.maxLg.value}px`,
      md: `${tokens.grid.web.maxMd.value}px`,
      sm: `${tokens.grid.web.maxSm.value}px`,
      xs: `${tokens.grid.web.maxXs.value}px`,
      xl: `${tokens.grid.web.maxXl.value}px`,
      '2xl': `${tokens.grid.web.max2xl.value}px`,
      '3xl': `${tokens.grid.web.max3xl.value}px`,
      '4xl': `${tokens.grid.web.max4xl.value}px`,
      '5xl': `${tokens.grid.web.max5xl.value}px`,
      '7xl': `${tokens.grid.web.max7xl.value}px`,
    },
    fontFamily: {
      display: ['Fixel Display', 'system-ui', 'sans-serif'],
      text: ['Fixel Text', 'system-ui', 'sans-serif'],
    },
    fontSize: Object.fromEntries(
      Object.entries(typography.fontSize ?? {}).flatMap(([key, tok]) => {
        // Об'єктний токен { value } і legacy-число дають однакову px-шкалу.
        const px = typeof tok === 'object' ? tok?.value : Number(tok);
        if (px == null || Number.isNaN(Number(px))) return [[key, tok]];

        const entry = { value: `${px}px`, lineHeight: 1.2 };
        return [[key, entry], ...(FONT_SIZE_ALIASES[key] ?? []).map((alias) => [alias, entry])];
      })
    ),
    lineHeight: {
      ...(typography.lineHeight?.min != null ? { snug: `${typography.lineHeight.min}` } : {}),
      ...(typography.lineHeight?.max != null ? { normal: `${typography.lineHeight.max}` } : {}),
      ...(typography.lineHeight?.tight?.value != null
        ? { tight: `${typography.lineHeight.tight.value}` }
        : {}),
    },
    letterSpacing: {
      tight: 0,
      wider: '0.05em',
    },
    transitionDuration: {
      fast: ms(duration.fast),
      min: ms(duration.min),
      normal: ms(duration.normal),
      max: ms(duration.max),
      slow: ms(duration.slow),
    },
    boxShadow: {
      subtle: elevation.subtle?.value,
      card: elevation.card?.value,
      overlay: elevation.overlay?.value,
    },
  };

  return JSON.stringify(themeExtend, null, 2);
};
