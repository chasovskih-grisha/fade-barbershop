# T-2104b · Сід барберів (4/12) — done 2026-09-27 · аудит 2026-09-28

- **Stage**: M0 (phase 0) · **Tags**: backend, devops, testing · **Complexity**: junior · **Depends on**: T-023
- **StoryPoints**: 4 · **Статус**: done

## What
Create сід-файл для барберів: тестові акаунти з різними спеціалізаціями, локаціями, графіками. Використовувати `prisma` seeders.

## Implementation plan

- `scripts/seed-dev.mjs` — Сід-барбери створені (seed-dev.mjs, role=barber, E.164).
- `scripts/seed-appointments.mjs` — Локації призначені (StaffAssignment ×3 локації + AvailabilityWindow Пн–Сб).

Checks:
- `pnpm docs:validate`

## QA

- `pnpm docs:validate` exit 0

## Why
Тестування запису, лояльності, персоналу потребує реальних барберів. Сід забезпечує різноманітні сценарії.

## Sources
- `scripts/seed-dev.mjs` — барбери вже сіялись тут (фантом 2026-09-27: `prisma/seeders/barbers.ts` не існував; аудитом встановлено, що окремий сід-файл не потрібен). Споживачі сідових барберів — `scripts/seed-appointments.mjs` (T-2104c) і сід-клієнти
- Тестові дані з T-301

## Реалізація (2026-09-27, аудит)
Задача фактично була **виконана раніше всередині `scripts/seed-dev.mjs`** (до сьогоднішнього дня): барбери Oleh/Taras з E.164-телефонами (`+380671110001/2`), `role='barber'`, `selfSchedule=false` створюються upsert'ом на **кожній** з 3 локацій — тобто «локації призначені» через StaffAssignment; графіки — AvailabilityWindow Пн–Сб 09:00–17:00 на кожну локацію (7-й день — вихідний, як вимагає OpeningHours VO). Плюс до цього дня додано:
- `src/seed-customers.ts` (T-2104a) і `scripts/seed-appointments.mjs` (T-2104c) читають цих же барберів — сідова лінійка замкнена.
- У `seed:dev`/`seed` додано хвіст `seed-appointments.mjs`; у `seed:e2e` — FIXED_IDS-режим для нього.

Дрібна прогалина проти букви специфікації («різні графіки») свідомо не розширювалась: для демо/e2e однакові графіки двох барберів достатні, а «різні графіки» — це адмін-фікстури T-045 (admin-availability e2e), не сід.

## Аудит 2026-09-28
Перехресна перевірка тверджень проти коду (`scripts/seed-dev.mjs`, `scripts/seed-appointments.mjs`, схема CRM T-4606):
- Твердження розділу «Реалізація» підтверджено: 2 барбери (Oleh/Taras, E.164, role=barber) × 3 локації (StaffAssignment), AvailabilityWindow Пн–Сб 09:00–17:00, upsert + idConflict-гвард.
- Специфікаційна прогалина «різні спеціалізації/графіки» — підтверджено як свідомий v1-скоуп, не дефект: ні `specializations`, ні зв'язку барбер–послуга в схемі none (матриця «барбер × послуга» — T-4522); розширення графіків демо-сідом розсинхронізувало б e2e (графікові сценарії — T-4523, інша модель даних).
- Слідство для суміжних: appointments сіються в хвості `pnpm seed` (порядок пайплайну виправлено в db54577), не `seed:dev`.

## Done
- [x] Сід-барбери створені (seed-dev.mjs, role=barber, E.164)
- [x] Локації призначені (StaffAssignment ×3 локації + AvailabilityWindow Пн–Сб)
- [x] Дані валідовані (живий прогін seed-appointments зчепився з довідниками; 538/538, coverage EXIT=0)
