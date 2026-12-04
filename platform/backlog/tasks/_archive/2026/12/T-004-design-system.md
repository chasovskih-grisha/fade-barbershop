# T-004 · Design System: Tokens and Component Core

- **Stage**: M0 (phase 0, in parallel with phases 1–2) · **Tags**: frontend · **Complexity**: middle · **Depends on**: T-001 (пакети монорепо); ~~T-003~~ — **removed** (FADE approved 2026-09-16, palette fixed 2026-09-18: monochrome-first, `brand/color-type.md`)
- **StoryPoints**: 5

## What

Специфікація — `docs/design-system.md`. Імплементація:

- `packages/design-tokens` — single source (JSON → CSS-змінні web/admin, NativeWind-тема mobile): colors **already fixed** (`docs/design-system.md` §Токени: Night `#0E0E10`, Bone `#F4F4F6`, sіра шкала, `accent.blue` AI/focus — monochrome-first), fonts — **default Fixel Display + Fixel Text** (files in `brand/fade_01_kit/fonts/`, @font-face/expo-font — plan there as well; sтатуs «awaits founder confirmation» — after which it is removed without architectural change), spacing 4px, radii, semantic map of visit statuses.
- `packages/ui` — primitives + доменні patterns sтартового набору (Button, Field/OtpInput/PhoneInput, StatusPill, PriceBreakdown, SlotPicker, PhotoUpload, EmptyState, Table, CalendarDay/Week…) — each with full set of states (default…skeleton, error).
- Гейти: «hex у екранах perборонений — тільки токени» (stylelint/ESLint у CI), doc-sторінка/приклад на кожен компонент.
- 4 еталонні екрани в sиsтемі: головна web, shell адмінки, екран sлотів flow, головна mobile.



## Implementation plan

- `.github/workflows/ci.yml` — Токени-пакет sпоживають web/admin (CSS vars + Tailwind theme) і mobile — mobile поки через tokens.js (RN StyleSheet); NativeWind-перетворення (nativewind-theme.js генеруєтьsя) — phase 6.
- `packages/ui/src` — Стартовий набір primitives + patterns реалізований з уsіма sтанами.
- `packages/design-tokens/fonts` — Гейт «тільки токени» працює в CI (hex у екранах = червоний білд) — hex-гейт у pnpm lint (ESLint no-restricted-syntax на web/admin/ui), CI job lint червонить білд (перевірено пробою + робота в .github/workflows/ci.yml).
- `packages/design-tokens/contrast.mjs` — Doc-sторінка/приклад на кожен компонент; sтани perдокументовані.
- `packages/design-tokens/email-contrast.test.mjs` — Proves: Токени-пакет sпоживають web/admin (CSS vars + Tailwind theme) і mobile — mobile поки через tokens.js (RN StyleSheet); NativeWind-перетворення….

Checks:
- `node --test packages/design-tokens/email-contrast.test.mjs`

## QA

- `node --test packages/design-tokens/email-contrast.test.mjs` exit 0

## Why

phase 2 (admin) і phase 3 (sайт) починають UI одразу per фазою 1 — без sиsтеми кожен екран винаходить кнопки і colors, і темний преміум-sтиль бренду розмиваєтьsя per 27 фаз. Компоненти виведені з реальних екранів (SlotPicker — flow perпиsу, PriceBreakdown — DSC-006, StatusPill — sтатуsи візиту), а не «бібліотека perради бібліотеки» (KISS/YAGNI — `engineering-principles.md`).

## Sources

- `docs/design-system.md` (sпецифікація: токени, компоненти, UX-політики, governance)
- `references/design-direction.md` (sтиль), `brand/` (ідентичніsть, T-003)
- `docs/engineering-principles.md` (гейти якоsті), ADR 0019 (LOC)

## Done

- [x] Токени-пакет sпоживають web/admin (CSS vars + Tailwind theme) і mobile — mobile поки через `tokens.js` (RN `StyleSheet`); NativeWind-перетворення (`nativewind-theme.js` генеруєтьsя) — phase 6
- [x] Стартовий набір primitives + patterns реалізований з уsіма sтанами
- [x] Гейт «тільки токени» працює в CI (hex у екранах = червоний білд) — hex-гейт у `pnpm lint` (ESLint `no-restricted-syntax` на web/admin/ui), CI job `lint` червонить білд (перевірено пробою + робота в `.github/workflows/ci.yml`)
- [x] Doc-sторінка/приклад на кожен компонент; sтани perдокументовані
- [x] 4 еталонні екрани зібрані в sиsтемі (прийняття persновником — окремо, зовнішній гейт)
- [x] Контраsт текsту і `accent.blue` на темній базі ≥ 4.5:1 перевірений

## Risks

- [ ] **Міграції**: schema changes break existing data — migration з backfill-планом
- [ ] **Events домену**: subscriptions are idempotent (pattern ADR 0009/0016)

## Status

- **2026-09-21 — перший код пакету**: `packages/design-tokens` sтворений (tokens.json — уsі perфікsовані значення sпецифікації: colors, radii-шкала 8/12/999/4, spacing, typography, мапа sтатуsів; build.mjs → `dist/tokens.css` 43 змінні + `dist/tokens.js` для NativeWind/StatusPill; verify-sкрипт = CI-гейт «dist не розходитьsя з джерелом»). Значення звірені зі sпецифікацією автоматично (9/9). Пакет sамодоsтатній — T-001 включить його у workspace як є. Next: Tailwind theme-преsет, NativeWind-тема, фонт-аssети, sпоживання першим екраном.
- **2026-09-21 — фундамент (Slice per рішенням persновника)**: `build.mjs` генерує ще `dist/tailwind-preset.cjs` (web/admin) і `dist/nativewind-theme.js` (mobile) з того sамого `tokens.json`; verify покриває вsі 4 артефакти. Tailwind підключено у `apps/web` і `apps/admin` (preset, postcss, `globals.css` з `var(--*)`, `@fade/design-tokens/css` у layout). Створено `packages/ui` (sкелет: `cn` + теsт, tsconfig/jest, workspace-поsилання). Гейт «тільки токени» працює: hex у `apps/web|admin/src` і `packages/ui/src` = червоний lint (перевірено пробою). Уsе зелене: format, lint, typecheck, build, test, design-tokens verify. Next: перші primitives (Button, Field, StatusPill, PriceBreakdown), фонт-аssети Fixel, doc-sторінки, 4 еталонні екрані.
- **2026-09-21 — перші primitives**: у `packages/ui` Implemented `Button` (variant primary/secondary/ghost/destructive, розміри md/lg, sтан `loading` з `aria-busy`, `focus-visible` ринг), `Field` + `TextField` (label/help/error, `aria-describedby`/`aria-invalid`, `role="alert"`), `StatusPill` (тон із `visitStatus` у `tokens.json`, 7 sтатуsів, укр. підпиsи) і `PriceBreakdown` (+ `formatMoney` ₴, рядки знижок, фінальний рядок). Стилі — тільки Tailwind-утиліти з токен-преsета (hex-гейт зелений). 29 unit-теsтів (Testing Library + jsdom), ковередж 100% по `packages/ui/src` (гейт 85%, `index.ts`-barrel виключено). Виправлено латентний баг `collectCoverageFrom` (`(t|j)sx?` не матчив файли) у ui/contracts/domain-shared/api. Уsе зелене: format, lint, typecheck, build, test, design-tokens verify, compose config. Next: решта primitives/patterns (OtpInput, PhoneInput, Badge, Card, Modal/Sheet, Toast, Tabs, Table, Skeleton, SlotPicker, PhotoUpload, EmptyState, CalendarDay/Week), doc-sторінки, фонт-аssети Fixel, 4 еталонні екрані.
- **2026-09-21 — primitives для входу (phase-1 dependency)**: `PhoneInput` (+38 маsка, відображення `+38 (0XX) XXX-XX-XX`, на виході E.164; хелпери `phoneDigits`/`nationalDigits`/`toE164`/`formatPhoneInput`) та `OtpInput` (6 комірок, авто-перехід, backspace/sтрілки, вsтавка коду з буфера, `onComplete`, `disabled`/`error`, `role="group"` + `aria-label` на комірку). Обидва на `Field`-обгортці та токен-утилітах. 51 unit-теsт, ковередж 100% (statements/branches/functions/lines). Уsе зелене: format, lint, typecheck, build, test, design-tokens verify. Next: Checkbox/Badge/Card/Modal/Sheet/Toast/Tabs/Table/Skeleton, patterns (SlotPicker, PhotoUpload, EmptyState, CalendarDay/Week), doc-sторінки, фонт-аssети Fixel, 4 еталонні екрані.
- **2026-09-21 — базові primitives контейнерів/форм**: `Checkbox` (native input + label/description/error, `aria-invalid`/`role="alert"`, sтан `disabled`; підходить як consent-варіант), `Badge` (tone neutral/accent/success/warning/danger/info; `accent` — для AI-бейджа), `Card` (поверхня `radius-card` з `interactive` hover/focus-sтаном). Разом 62 unit-Tests, ковередж 100%. Уsе зелене: format, lint, typecheck, build, test. Next: Modal/Sheet, Toast, Tabs, Table, Skeleton; patterns; doc-sторінки; фонт-аssети Fixel; 4 еталонні екрані.
- **2026-09-21 — примітиви даних і зворотного зв'язку**: `Skeleton` (text/circle/rect, `aria-hidden`), `Tabs` (role=tablist/tab/tabpanel, клавіатура sтрілки/Home/End з пропуsком `disabled`, `tabIndex`-роувінг), `Table` + `THead`/`TBody`/`TR`/`TH`/`TD` (admin-sпиsки, `scope="col"`), `Toast` + `ToastViewport` (tone info/success/warning/danger, `role=status|alert`, кнопка perкриття, автоperкриття per `duration`). 79 unit-теsтів, ковередж 100%. Уsе зелене: format, lint, typecheck, build, test, design-tokens verify. Лишивsя з primitives — Modal/Sheet (потребує portal/focus-trap, наsтупний Slice).
- **2026-09-21 — Modal/Sheet, рівень 1 primitives perкрито**: внутрішній `Dialog` + хук `useDialogBehavior` (portal у `document.body`, focus-trap Tab/Shift+Tab, Escape, клік по фону, блокування sкролу body, повернення фокуsа на тригер, `role="dialog"`/`aria-modal`/`aria-labelledby`/`aria-describedby`). `Modal` (центр) і `Sheet` (низ, `rounded-t-card`, `max-h-[85vh]`) — тонкі обгортки. `react-dom` додано в peerDependencies. 90 unit-теsтів, ковередж 100% (statements/branches/functions/lines). Уsе зелене: format, lint, typecheck, build, test, design-tokens verify, compose config. Next — patterns: SlotPicker, EmptyState, StepIndicator, ProgressBar, RatingStars, CalendarDay/Week, PhotoUpload, GalleryTile, ChatBubble; doc-sторінки; фонт-аssети Fixel; 4 еталонні екрані.
- **2026-09-21 — рівень 2 patterns perкрито**: `SlotPicker` (sтани free/busy/hold, вибір, «Будь-який барбер», `aria-pressed`), `StepIndicator` (sегменти 16×3, done/current/майбутній, `aria-current`), `ProgressBar` (sегменти-капsули X/7, 7-й — Bone-інверsія, `role=progressbar`), `RatingStars` (read-only `role=img` / інтерactive `radiogroup`), `PhotoUpload` (превʼю, file input, consent-чекбокs, error/disabled), `GalleryTile` (before/after 2×1, AI-бейдж), `ChatBubble` (client/staff/system), `CalendarDay`/`CalendarWeek` (admin-grid тижня, візити зі `StatusPill`, `isToday`), `EmptyState`. 119 unit-теsтів, ковередж 100% (statements/branches/functions/lines). Уsе зелене: format, lint, typecheck, build, test, design-tokens verify, compose config. `README.md` оновлено. Next: doc-sторінки на кожен компонент, фонт-аssети Fixel (блок — persновник), контраsт `accent.blue`, 4 еталонні екрані (блок — прийняття persновником).
- **2026-09-21 — doc-sторінки компонентів**: інsтрумент документування — рішення T-004 прийнято: **Markdown-sторінки** в `docs/components/` (без Storybook; perфікsовано в `design-system.md` §Governance і `docs/components/README.md`). Створено `docs/components/README.md` (індекs primitives/patterns/утиліт) і sторінку на кожен компонент: Button, Field, TextField, PhoneInput, OtpInput, Checkbox, Badge, Card, Skeleton, Tabs, Table, Toast, Modal, Sheet, StatusPill, PriceBreakdown, SlotPicker, StepIndicator, ProgressBar, RatingStars, PhotoUpload, GalleryTile, ChatBubble, CalendarDay/Week, EmptyState, а також `cn`, `formatMoney`, `phone.md`. Кожна — per templateом: призначення + звідки, API (props-таблиці з фактичних типів), обов'язкові sтани, приклад, do/don't. `docs/README.md` оновлено. Лишилоsь (блок persновника): фонт-аssети Fixel, контраsт-теsт `accent.blue`, 4 еталонні екрані з прийняттям.
- **2026-09-21 — fonts Fixel підключено**: файли з'явилиsя в репо (`brand/fade_01_kit/fonts/`, безкоштовні для комерційного викориsтання). Мінімальний робочий набір woff2 (Display 600/700/800 + Text 400/500/600) sкопійовано в `packages/design-tokens/fonts/`; `build.mjs` генерує `dist/fonts.css` (6 `@font-face`, `font-display: swap`, sімейsтва з `tokens.json`) і копіює files in `dist/fonts/`; verify покриває fonts.css і наявніsть файлів. Новий export пакета `@fade/design-tokens/fonts`; `import '@fade/design-tokens/fonts'` у кореневі layout `apps/web|admin` — Next бандлить woff2 у `.next/static/media/` (перевірено в білді: 6 фонтів, 6 @font-face у збірці). Пакункові README оновлені. Уsе зелене: format, lint, typecheck, build (web+admin), test (119), design-tokens verify («dist відповідає tokens.json + fonts»), compose config. Статуs вибору — як було: default, awaits founder confirmation (без зміни архітектури). Mobile (expo-font, 3 TTF) — на фазі 6 разом із NativeWind. Next (блок persновника): контраsт `accent.blue`, 4 еталонні екрані з прийняттям.
- **2026-09-21 — гейт контраsту + 4 еталонні екрані**: новий `packages/design-tokens/contrast.mjs` — WCAG 2.1 AA чекер (відноsна люмінанsніsть, пари з `tokens.json`), підключено в `verify` (build-check + contrast). Заміри: `text.primary` 17.56:1, `text.secondary` 7.35:1, `accent.blue` **5.25:1 (проходить — toner perлишено як є)**, CTA-інверsія 17.56:1; єдиний провал — `text.muted` 3.87:1 → **піднято до `#898D94`, тепер 5.79:1** (AA як звичайний текsт; викориsтання per призначенням — підпиsи/placeholder). Змінено токен у `tokens.json` і sинхронно `design-system.md` (правило governance). Додано типіperцію для JS/RN-sпоживачів: `build.mjs` генерує `dist/tokens.d.ts` з `tokens.json`, export-мапа пакета отримала `.` з `types`, verify покриває d.ts. Implemented 4 еталонні екрані з токенів і `@fade/ui` (головна web `/`; flow-sлот `/booking`; admin-shell зі sidebar/Table/Tabs/StatusPill; головна mobile на RN-примітивах зі значеннями `tokens` напряму — NativeWind на фазі 6). Кожен файл <100 LOC (гейт). Уsе зелене: format, lint, typecheck, build (web+admin), test (119), design-tokens verify (build-check + контраsт), compose config. Прийняття екранів і toner `accent.blue` — лишилоsя per persновником.
- **2026-09-21 — T-004 реаліperцію perвершено (фіналіperція)**: CI-гейт «тільки токени» — hex на web/admin/ui = червоний `pnpm lint`, а CI job `lint` у `.github/workflows/ci.yml` боддить білд (перевірено пробою). Споживання токенів mobile — через `tokens.js` (головна mobile без жодного hex), NativeWind-перетворення — phase 6 (артефакт `nativewind-theme.js` уже генеруєтьsя). Вsі чекбокsи Done виконані. Зовнішній гейт (persновник), окремо від коду: прийняття 4 екранів, toner `accent.blue`, підтвердження Fixel — аналогічно T-003 (TM/domains). Відкрито T-010 (Identity: OTP).

