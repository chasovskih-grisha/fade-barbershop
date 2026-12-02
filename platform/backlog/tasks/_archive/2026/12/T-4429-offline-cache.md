# T-4429 · Offline-кеш розкладу і локацій

- **Stage**: M2 (phase 5) · **Tags**: mobile, ux · **Complexity**: middle · **Depends on**: T-070
- **StoryPoints**: 5

## What

Надійний локальний кеш початкових даних у додатку (локації/T-021, послуги/T-024, графік на тиждень/T-023): стислий формат, TTL з обновлением при повторі, offline-режим повертає кеш з розміткою «застарілі дані», повторні запити не дубльються на старті.

## Why

Клієнт заходить у метро / сільській зоні — додаток повинен бути впізнаваним; без кешу це порожній сплеш + помилка «мережа».

## Sources

- client-screens.md; ux-guidelines.md; products.md (продукт-requirements до додатка T-070)

## Done

- [ ] Дубльовані стартові запити відсутні; кеш зволожується фоном
- [ ] Offline показує «застарілі» дані з банером; онлайн — свіже
- [ ] Тест «оновлення кешу при новому розкладі» (TTL)

## Risks

- [ ] **Застарілий розклад**: кеш довше TTL прирівнюється до оффлайна (показ «застарілі», не приховування)

## Implementation plan

Paths:
- apps/mobile/src/lib/cache-entry.ts
- apps/mobile/src/lib/cache-storage.ts
- apps/mobile/src/lib/offline-cache.ts
- apps/mobile/src/lib/startup-data.ts
- apps/mobile/src/lib/use-biometric-login.ts
- apps/mobile/src/lib/offline-cache.spec.ts
- apps/mobile/src/lib/use-biometric-login.test.tsx
- apps/mobile/src/lib/use-startup-data.test.tsx

Checks:
- pnpm --filter @fade/mobile exec jest --runTestsByPath "$PWD/apps/mobile/src/lib/offline-cache.spec.ts" "$PWD/apps/mobile/src/lib/use-biometric-login.test.tsx" "$PWD/apps/mobile/src/lib/use-startup-data.test.tsx"

## QA

- `pnpm --filter @fade/mobile exec jest --runTestsByPath "$PWD/apps/mobile/src/lib/offline-cache.spec.ts" "$PWD/apps/mobile/src/lib/use-biometric-login.test.tsx" "$PWD/apps/mobile/src/lib/use-startup-data.test.tsx"` exit 0
