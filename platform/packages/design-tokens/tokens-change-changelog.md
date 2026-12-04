# Design token changelog

Зміни значень і складу токенів. Формат — [Keep a Changelog](https://keepachangelog.com/uk/1.1.0/);
версія збігається з `@fade/design-tokens`. Будь-яка зміна значень — лише через
`tokens.json` + синхронний запис тут (governance: зміна токенів = ADR).

## [Unreleased]

### Removed
- Дубльовані значення світлої теми в `apps/web/src/app/globals.css`. Світлі
  поверхні тепер походять лише з `color.lightTheme` (`--color-lightTheme-paper`,
  `--color-lightTheme-ink` у `dist/tokens.css`). Джерело правди — одне.

### Changed
- `dist/tokens-css.js` (`@fade/design-tokens/css-text`, інлайн у `<head>`) тепер
  мініфікований: без коментарів і вирівнювання — 3.9 KB замість 7.8 KB на кожну
  відповідь. `dist/tokens.css` зберігає коментарі для рев'ю.
- `color.border.default` `#26282C` → `#63666C` (1.31:1 → 3.35:1 на `surface.base`,
  3.14:1 на `surface.raised`), `color.border.strong` `#3A3D42` → `#7A7E85`.
  `border.default` — це межа полів вводу й карток (`border.input/card/micro`
  вказують на нього), тож вона підпадає під WCAG 2.2 1.4.11 (3:1), а не є
  суто декоративним розділювачем. Гейт додатково перевіряє `border.strong`
  і межу на `surface.raised`; ієрархія default < strong збережена.

### Fixed
- Контраст-гейт (`contrast.mjs`) читає `color.lightTheme`, а не неіснуючий
  `tokens.light`, тому пари світлої теми знову перевіряються автоматично.
- Відновлено загублені секції `typography` (fontFamily, fontSize, lineHeight,
  numeric), `visitStatus` і `email.radius/spacing/fontStack/fontSize`. Без них
  падала сторінка `/design-system` (`tokens.typography.fontSize` → undefined),
  ламався рендер мобільного застосунку та генерація `dist/`.

### Added
- `color.border.hairline` `#3A3D42` (~1.6:1 на `surface.raised`) — декоративний
  контур контейнерів, утиліта `border-line-hairline`. Свідомо поза 3:1-гейтом:
  це не межа контрола, тож замінює `border.default` лише в повторюваних
  карткових списках (крок локацій у записі, список локацій), де 3:1-обриси
  12 однакових карток читалися як вайрфрейм. `border.default` лишається
  єдиною межею полів і фокус-контролів; при ховері `hairline` піднімається до
  `border.default`, а не до `strong`, щоб не стрибати через два рівні.
- `Card` отримав проп `border: 'default' | 'hairline'` (типово `default`).
- `color.lightTheme` розширено до повної палітри (surface, border, text,
  accent, interactive, semantic). `dist/tokens.css` генерує з неї блок
  `html[data-theme='light']`; `globals.css` більше не тримає жодного hex
  світлої теми, тож перемикач теми й `prefers-color-scheme` споживають лише
  токени.
- Контраст-гейт перевіряє й пари світлої теми (text primary/secondary/muted,
  accent.blue, accent.onSolid на accent.solid) — усі ≥ 4.5:1.
- `tokens/alias-map.json` — застарілі імена токенів → канонічні шляхи.
  Генерується `build.mjs` разом з `dist/`; `build.mjs --check` падає, якщо мапа
  розійшлася з `tokens.json` або аліас вказує на інше значення.

## [0.1.0]

### Added
- Початковий набір токенів: `color`, `radius`, `spacing`, `grid`, `motion`,
  `icons`, `email`; генерація `dist/tokens.css`, `dist/tokens.js`,
  `tailwind-preset.cjs`, `nativewind-theme.js`, `fonts.css`.
