# T-4611 · Дизайн-система листів: email-токени, layout-примітиви та migration шаблонів

- **Stage**: M2 (phase 7) · **Tags**: backend, notifications · **Complexity**: middle · **Depends on**: T-4608, T-4523, T-4555
- **StoryPoints**: 11
- **Пріоритет**: найвищий одразу після хрому T-4609. Порядок: a → b (`lockup-on-milk.svg`) → c. До T-4614.

## What

Перший лист вже надіслано (T-4608, done), але це **одна функція з одним шаблоном**, у якій бренд, кольори й верстка зашиті в рядок. Аудит 2026-09-29 `apps/api/src/notifications/application/booking-confirmation-template.ts`:

- кольори зашиті вручну: `color:#666` (підпис) і `color:#111` (значення) — жоден не з токенів; `#111` випадково збігається з `lightTheme.ink`, а `#666` — це не токен узагалі;
- бренд — текстовий рядок `<h2>FADE — візит записано ✂️</h2>` (`:73`): **жодного логотипа**, хоча в `brand/logo/system/` є `lockup-on-milk` (світлий логотип для листів);
- типографіка ігнорується: `font-family:-apple-system,Segoe UI,Roboto,sans-serif` захардкоджена; дизайн-система вимагає Fixel, але **Fixel у листах не працює** (Gmail вирізає webfont, Outlook не підтримує) — це свідома система-стандартна заміна, яку треба зафіксувати, а не випадковість;
- `max-width:480px` на `div`, таблиця без ширини й без `role="presentation"` — вузькі екрани й частина клієнтів ламають сітку;
- none альтернативного тексту, прегедж-блоку, посилання «відписатися», футера з реквізитами (до GDPR-питань — ADR-залежне);
- `escapeHtml` покриває 4 символи — none захисту атрибутів (контекст не екранується, бо контекстів у конкатенації none).

`EmailInput` (`shared/email/ports.ts`) вже має `text` + необов'язковий `html` — тобто порт готовий до пари «текст + HTML» без змін контракту.

Задача вводить **email-шар дизайн-системи** поверх існуючих шаблонів, щоб наступні листи не починались з нуля.

**(1) Email-токени.** Наріжка `lightTheme` (`paper`/`ink`) плюс окремий набір `email.*` у `packages/design-tokens/tokens.json` (bg, surface, text primary/secondary, border, accent, radius, spacing) — з **виміряним** контрастом через наявний `contrast.mjs`. Правило: email — світла тема `Paper`/`Ink` (так прямо в `design-system.md` §Кольори), темна тема сайту в листи не заходить.

**(2) Layout-примітиви.** Чисті функції в `notifications/`: `emailLayout({ preheader, title, body, footer })`, `emailTable(rows)`, `emailButton`, `emailLogo(variant)`, `emailText` — таблична сітка, inline-CSS (email-клієнти вирізають `<style>`), `role="presentation"`, `width:100%` + `max-width`, без зовнішніх ресурсів і скриптів (без `<img>`, крім логотипа-хоста). Логотип береться з `packages/brand-assets` (T-4609a) — `lockup-on-milk.svg`, бо лист на paper. Нічний хром продуктів (`lockup-on-dark.svg`) сюди не підставляється: його ставлять T-4609b/c/d. Без асета — текстовий фолбек.

**(3) migration.** T-4608 переводиться на примітиви; з'являється ** другий** шаблон (рекомендація/чек) — щоб Verify, що примітиви справді перевикористовуються, а не «підганяються» під одного листа. T-4523 (редагування текстів) лишається власником контенту, T-4555 — власником каналів і ретраїв; ця задача дає їм API, а не замінює їх.



## Implementation plan

- `apps/api/src/notifications/application/booking-confirmation-template.ts` — Нарізка email.* у packages/design-tokens/tokens.json (bg, surface, text, border, accent, radius, spacing) + перевірка контрасту ≥ 4.5:1 через contrast.mjs.
- `packages/design-tokens/tokens.json` — Зафіксоване правило шрифтів: email = системний стек, Fixel не використовується (пояснення в README) — регрес-тест, що кастомний шрифт не просочився.
- `apps/api/src/notifications/application/booking-confirmation-template.spec.ts` — Proves: Нарізка email.* у packages/design-tokens/tokens.json (bg, surface, text, border, accent, radius, spacing) + перевірка контрасту ≥ 4.5:1 через contrast.mjs.

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/notifications/application/booking-confirmation-template.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/notifications/application/booking-confirmation-template.spec.ts` exit 0

## Why

Кожен наступний лист (T-080 нагадування, T-4479 покинутий кошик, T-4459 день народження, T-4434 чек, T-4454 win-back) — це копія першого рядка замість перевикористання. Без спільних примітивів до кінця M2 буде 5+ копій з різними відступами, кольорами й жодним логотипом, а T-4523/T-4555 отримають по 5 файлів для редагування текстів. Крім того, «шапка без логотипа» — це перша точка, де клієнт бачить FADE: у листі, а не на сайті.

## Sources

- `design-system.md` §Кольори (світла тема `Paper`/`Ink` — «для роздруківок, **email**, документів»), §Типографіка (Fixel), §Компоненти
- `packages/design-tokens/tokens.json` (`lightTheme.paper/ink`, `text.*`, `border.*`, `radius.*`, `spacing.*`) + `contrast.mjs` (перевірка контрасту)
- `brand/logo/system/lockup-on-milk.svg` (світлий логотип для листів); T-4609a (`packages/brand-assets`)
- `apps/api/src/notifications/application/booking-confirmation-template.ts` + `shared/email/ports.ts` (`EmailInput`: `text` + `html?`); `apps/api/src/notifications/README.md` (межі контексту)
- T-4608 (done, перший лист), T-4523 (тексти — не тут), T-4555 (канали — не тут); T-080 (push-контекст)

## Done

- [ ] Нарізка `email.*` у `packages/design-tokens/tokens.json` (bg, surface, text, border, accent, radius, spacing) + перевірка контрасту ≥ 4.5:1 через `contrast.mjs`
- [ ] Зафіксоване правило шрифтів: email = системний стек, Fixel **не** використовується (пояснення в README) — регрес-тест, що кастомний шрифт не просочився
- [ ] `emailLayout` / `emailTable` / `emailButton` / `emailLogo` / `emailText` — чисті функції, inline-CSS, `role="presentation"`, без зовнішніх ресурсів і скриптів
- [ ] `emailLogo` бере світлий lockup з `packages/brand-assets`; **фолбек** — текстовий wordmark, якщо асету none; з `alt`
- [ ] Шаблон T-4608 мігрований на примітиви: жодного хардкоду кольорів (тест на `#[0-9a-f]{3,6}` поза дозволеним набором)
- [ ] Другий шаблон (чек або рекомендація) на тих самих примітивах — доказ перевикористання
- [ ] `text`-альтернатива листа генерується з тих самих даних (лист не «HTML-only»); plain-text лишається читабельним без рамок
- [ ] Всі значення екрановані в **контексті** (текст і атрибути), не тільки в тексті
- [ ] Tests: снапшоти HTML/text на кожен шаблон, контраст токенів, escape-Tests, перевірка відсутності `<script>`/зовнішніх URL
- [ ] README `notifications` оновлено: де токени, де примітиви, що належить T-4523/T-4555
- [ ] `pnpm docs:validate` зелений

## Risks

- [ ] **Непомітна регресія контрасту**: кольори «на око» звірено — є `contrast.mjs`, має бути в CI для `email.*`
- [ ] **Fixel у листах**: webfont не працює в Gmail/Outlook — вигляд «як на сайті» неможливий; треба явно задокументувати системний стек, інакше щоразу сперечкатимось
- [ ] **Дублювання з T-4523 і T-4555**: якщо ця задача почне редагувати тексти або додавати канали — межа контексту (`notifications/README.md`) порушена
- [ ] **Примітиви, «підігнані» під один лист**: другий шаблон — обов'язкова перевірка, інакше через місяць з'явиться ще п'ять версій layout
- [ ] **Логотип як зовнішній `<img>`** блокується у деяких клієнтах → потрібен fallback на текст (обумовлено), а не порожнє місце
- [ ] **`html` без `text`** знову прийде в наступному шаблоні — контракт `EmailInput` робить `text` обов'язковим саме тут; тест на обов'язковість
- [ ] **Роздута версія**: макери Outlook (VML) і медіа-запити — не намагатися робити «все», краще вісім-теговий надійний лист

## Розмежування (не в цій задачі)

- Тексти шаблонів в адмінці — T-4523 (власник контенту)
- Канали, ретраї, дедуплікація, переваги — T-4555/T-4570
- Push-канал і in-app — T-080/T-4570
- Асети бренду в платформі, конвеєр — T-4609/T-4609a
- Темна тема в листах — за межами v1 (жодного листа «у стилі сайту»)
- Масові розсилки, HTML-редактор — T-4555/T-4523, не тут

## Розбивка (слайси, 11 SP)

1. **T-4611a · Email-токени і правило шрифтів** *(junior, 3 SP)* — нарізка `email.*`, контраст у CI, documented system-font rule.
2. **T-4611b · Layout-примітиви листа** *(middle, 5 SP)* — `emailLayout`/`Table`/`Button`/`Logo`/`Text`, фолбек лого, снапшоти.
3. **T-4611c · migration T-4608 і другий шаблон** *(junior, 3 SP)* — переведення першого листа, доказ перевикористання другим листом, README.
