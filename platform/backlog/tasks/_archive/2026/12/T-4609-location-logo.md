# T-4609 · Логотип локації: асети бренду, модель, адмін-UI і публічне використання

- **Stage**: M1 (phase 2) · **Tags**: backend, branding · **Complexity**: middle · **Depends on**: T-021, T-4406, T-4508, T-002
- **StoryPoints**: 14
- **Пріоритет**: найвищий (2026-11-09). Береться до T-4614 і до решти M1–M3. Порядок слайсів: a → b, c, d паралельно. Лист (T-4611) — одразу після.

## What

Мережевий знак FADE є в `brand/logo/system/` і вже скопійований у `packages/brand-assets`. Продукти його не малюють. Аудит 2026-11-09:

| Де має бути лого | Що є фактично |
|------------------|---------------|
| `brand/logo/system/` | `mark-fa.svg`, `mark-fa-on-dark.svg`, `mark-fa-on-milk.svg`, `lockup.svg`, `lockup-on-dark.svg`, `lockup-on-milk.svg`, `favicon.svg`/`16`/`32`, `app-icon-1024.svg` — повний набір, з окремими варіантами на темному і на молочному |
| `packages/brand-assets` | Файли на місці, `verify` є в CI. Жодне з `apps/web`, `apps/admin`, `apps/mobile` пакет не імпортує |
| Сайт | `SiteHeader.tsx`, `SiteFooter.tsx`, `login/page.tsx` малюють слово «Fade» шрифтом Fixel. `public/` і `app/icon` відсутні |
| Адмінка | `BrandWordmark.tsx` — іконка `check` і три прямокутники, підпис «Логотип Fade». Логін — «Fade · Admin» шрифтом. Вкладки none |
| application | `app.json` називається Barbershop і не має `icon` / `splash`. `assets/icon.png`, `splash.png`, `favicon.png` — текстові заглушки. Головна — `<Text>Fade</Text>` |
| Листи | `booking-confirmation-template.ts` — `<h2>FADE — візит записано</h2>`. Це T-4611, не хром продукту |
| Логотип локації | Модель, бакет `location-brand` і секція в адмінці вже є (T-4609a). Публічні картка і hero логотип не читають |

**Полярність, зафіксована 2026-11-09.** Усі три продукти стоять на night `#0E0E10` (`design-system.md` §Кольори). Прозорі `lockup.svg` і `mark-fa.svg` залиті ink `#111111` і на цьому тлі зникають. Хром бере самодостатні нічні файли: `lockup-on-dark.svg` (шапка, футер, логін, широка адмінка), `mark-fa-on-dark.svg` (вузький рейл і розмір нижче 120 px), `favicon.svg` (вкладка). Іконка застосунку — `app-icon-1024.png` з `brand/logo/system/` (квадрат, без маски). Лист лишається на paper і бере `lockup-on-milk.svg` (T-4611).

Задача складається з чотирьох частин.

**(1) Конвеєр асетів бренду в платформу.** `brand/` лежить **поза** `development/platform/`, а `AGENTS.md` (платформа) забороняє змішувати бізнес-documents з кодом — отже,Build-time-імпорт із кореня репозиторію не проходить правило. Рішення: `packages/brand-assets/` — svg/png бренду + `README` з походженням кожного файлу (`brand/logo/system/…`, дата копіювання, призначення: `mark` / `lockup` / `favicon` / `app-icon`) і скрипт синхронізації з checksum. Джерело правди лишається `brand/`; пакет — **збутковий артефакт**, оновлення = ресинк + візуальна перевірка (див. risks).

**(2) Логотип локації — модель і завантаження.** Локація вже носить власну назву («FADE Podil», «FADE Obolon», «FADE Lviv» — `nearest-locations.e2e.setup.ts:29`), тож локальний знак — не вигадка, а продовження наявної моделі. `LocationLogo`: `variant` (`mark` | `lockup`), `lightUrl` / `darkUrl`, `alt` (обов'язковий — лого не decorative, читається скринрідером), `updatedAt`, прив'язка до `Location`. Завантаження — через **`PublicMediaStorage`** (новий порт у `shared/`, сестринський до `PhotoStorage` з T-043): публічний бакет, resize/crop, WebP. Публічні картинки не персональні дані, тому ADR 0015/0008 їх не стосуються — на відміну від бакета `haircut-ai-photos` (приватний за замовчуванням, T-001a).

**(3) Адмін-UI локації і публічне використання.** Секція «Логотип» на сторінці локації (сусідня до контактів/галереї з T-4406) з preview на темному і на молочному — уже в коді. Публічне ще ні: картка локації в `/locations`, hero `/locations/{code}`, `Schema.org image`/`logo`. **Фолбек — обов'язковий**: локація без логотипа показує мережевий `mark-fa-on-dark.svg` і ніколи не «порожню діру» (те саме правило, що в `Avatar`, див. T-4507d). Вкладка браузера — завжди мережевий `favicon.svg`, не логотип окремої локації.

**(4) Хром трьох продуктів.** Сайт (шапка, футер, логін, вкладка), адмінка (сайдбар, логін, вкладка), application (головна, іконка, splash, назва FADE). Жодна з цих точок не набирає слово «Fade» замість знака.



## Implementation plan

- `apps/api/src/locations/domain/location-logo.ts` — packages/brand-assets/: асети бренду + README з походженням і скрипт синхронізації з checksum; pnpm --filter @fade/brand-assets verify у CI (аудит 2026-11-09; лишився exports — T-4609a).
- `apps/api/src/locations/application/set-location-logo.ts` — PublicMediaStorage (порт + S3/MinIO-адаптер): публічний бакет location-brand, завантаження, WebP, ключ локації (у коді).
- `apps/api/src/locations/application/delete-location-logo.ts` — Модель LocationLogo + migration; GET /locations/{code} віддає logo.
- `apps/api/src/locations/domain/location-logo.spec.ts` — Proves: packages/brand-assets/: асети бренду + README з походженням і скрипт синхронізації з checksum; pnpm --filter @fade/brand-assets verify у CI (аудит….

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/locations/domain/location-logo.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/locations/domain/location-logo.spec.ts` exit 0

## Why

Три причини, по сутності одна — **бренд не доходить до клієнта нікуди**:

1. **Правило дизайн-системи порушене в коді.** `design-system.md` §Типографіка: «Правило пари: wordmark/lockup — тільки кастомний (`brand/logo/system/lockup.svg`), шрифт ніколи не замінює лого». `SiteHeader.tsx` малює логотип шрифтом display. Тобто на публічному сайті зараз не той знак, який затверджений у `brand/`.
2. **Друга локація не відрізняється.** `Location` має `name`/`code`/`address`, але жодного візуального ідентифікатора; при розширенні мережі (M6, T-302) три точки з одним силуетом — це втрата позиціонування (`locations/CLT-01/brand/positioning.md`).
3. **Канал листів без знака.** T-4608 надіслав перший лист у вигляді текстового `<h2>`; без асету жоден наступний лист (T-080 нагадування, T-4434 чек, T-4454 win-back) не зможе мати шапку.

## Sources

- `brand/logo/system/` (набір асетів і README із правилами варіантів on-dark/on-milk); `design-system.md` §Типографіка (правило пари), §Кольори (світла тема `Paper`/`Ink` — «для роздруківок, **email**, документів»)
- `web-screens.md` §0/§1/§2 (герой, картка локації, деталі — споживачі) — **документ відновлюється, див. журнал 2026-09-29**
- `admin-screens.md` §1.2 (форма локації — секція «Дані локації»); `MNG-ADM-01`; сусідня T-4406 (контакти/галерея — той самий екран)
- T-4508 (web-shell, done — споживач), T-021 (CRUD локацій, done), T-002 (MinIO-бакети, done), T-043 (`PhotoStorage` — патерн порту)
- ADR 0015 (фото = персональні дані — логотип під ним **не** підпадає, тому публічний бакет), ADR 0019 (LOC < 100)

## Done

- [x] `packages/brand-assets/`: асети бренду + README з походженням і скрипт синхронізації з checksum; `pnpm --filter @fade/brand-assets verify` у CI (аудит 2026-11-09; лишився `exports` — T-4609a)
- [x] `PublicMediaStorage` (порт + S3/MinIO-адаптер): публічний бакет `location-brand`, завантаження, WebP, ключ локації (у коді)
- [x] Модель `LocationLogo` + migration; `GET /locations/{code}` віддає `logo`
- [x] Адмін-UI: секція «Логотип» на сторінці локації, завантаження, preview light/dark, видалення
- [x] Публічне використання: картка `/locations`, hero `/locations/{code}`, `Schema.org logo`/`image`; вкладка — мережевий `favicon.svg`
- [x] Фолбек на `mark-fa-on-dark.svg`, коли логотип локації не заданий; тест на кожній точці споживання
- [x] Хром сайту, адмінки і застосунку бере нічні файли з `packages/brand-assets` (T-4609b/c/d); слово «Fade» шрифтом більше не є знаком
- [x] `alt` обов'язковий і не порожній; логотип не `aria-hidden`
- [x] Tests: юніт на use case логотипу, e2e на завантаження і публічну відповідь, тест фолбека, тест синтифайла бренду
- [x] Update `coverage-matrix.md` (рядок `locations` + новий `shared`), `admin-screens.md` §1.2 (поле «Логотип»); DoD-чекліст запуску вже покриває логотип рядком фази 2 (окремої секції даних локації немає — паритет секцій тримає `docs:validate`)
- [x] `pnpm docs:validate` зелений

## Risks

- [ ] **Публічний бакет ≠ три бакети з T-001a.** Усі три створено приватними (`mc anonymous set none`), `LocationPhoto` тримає зовнішні URL (у сіді — unsplash), тобто публічного медіа-конвеєра в платформі **не існує**. Рішення: окремий публічний бакет + `next/image` `remotePatterns`; альтернатива (віддача через контрлер з ACL) — гірша для кешів і варта для статики
- [ ] **Джерело правди роздвоїться**: `brand/` і пакет. Лікується provenance-README + checksum + правило «ресинк при зміні бренду»; без цього пакет тихо відстане
- [ ] **Підміна шрифтом повернеться**: якщо шапка, футер, логін, сайдбар адмінки або головна застосунку лишаться зі словом «Fade», задача не виконана — перевірка в браузері, а не лише тест
- [ ] **Невидимий знак на night**: прозорий `lockup.svg` / `mark-fa.svg` (ink) на `#0E0E10` зникає. Хром бере `*-on-dark`. Лист бере `lockup-on-milk.svg` і не ділить файл із хромом
- [ ] **Формат**: svg у `next/image` потребує `dangerouslyAllowSVG` (обережно) — краще png із бренд-киту (`app-icon-1024.png`) або окремий CSP-allowlist
- [ ] **Мовчання замість фолбека** — найгірший варіант: порожня іконка на публічній сторінці; фолбек обов'язковий у кожній точці споживання

## Розмежування (не в цій задачі)

- Логотип у листах — **T-4611** (кіт листів споживає асет, але верстку робить T-4611b)
- Вивіска, зовнішні носії, локальні папки `locations/{CODE}/brand/local-signage/` — бренд-процес (`brand/`), не платформа
- Портфоліо робіт барбера (before/after) — T-190/T-191; фото клієнтів — T-150, за ADR 0015
- Media-платформа з CDN/ClamAV/версіями — T-4201 (M6); тут лише мінімальний конвеєр для публічних зображень
- Маркетингові банери з `fade_01_kit/marketing/` — бренд-процес, не ці слайси

## Розбивка (слайси, 14 SP)

1. **T-4609a · Конвеєр асетів бренду, модель логотипа і адмін-UI** *(middle, 5 SP)* — `packages/brand-assets`, `PublicMediaStorage`, `LocationLogo`, секція в адмінці. Конвеєр і секція вже в дереві; залишок — `exports` пакета.
2. **T-4609b · Публічне використання на сайті** *(junior, 3 SP)* — шапка, футер, логін, вкладка, картка, hero, Schema.org, фолбек `mark-fa-on-dark`.
3. **T-4609c · Мережевий знак в адмінці** *(junior, 3 SP)* — сайдбар, логін, вкладка. Прибирає `BrandWordmark` з іконки `check`.
4. **T-4609d · Мережевий знак у застосунку** *(junior, 3 SP)* — головна, `app.json`, PNG-іконка, splash. Прибирає текстові заглушки в `assets/`.
