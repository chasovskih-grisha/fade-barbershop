# T-6008a · Drill відновлення Postgres на локальному стеку

- **Stage**: M10 · **Tags**: devops, reliability · **Complexity**: middle · **Depends on**: T-6008
- **StoryPoints**: 3

## What

Виконуваний drill у `infra/pitr`: зняти бекап локальної бази з `infra/docker-compose.yml`, відновити
його в чисту базу, порівняти кількість рядків у ключових таблицях і вийти з нулем лише за збігу.
Скрипт друкує виміряні RTO (секунди) і RPO (нуль втрачених рядків).

## Why

T-5010 вимагає хаос-дрили на staging-кластері, якого в репозиторії немає, тому жодна перевірка не
могла бути названа (дефект T-6008). Локальний drill дає справжній `Checks:`, який біжить на
docker-compose і не залежить від хмари.

## Sources

- T-5010; T-6008; ADR 0015
- `infra/docker-compose.yml`, `infra/pitr`

## Done

- [x] `infra/pitr/restore-drill.sh` знімає бекап, відновлює в чисту базу й порівнює рядки
- [x] Ненульовий вихід при розбіжності або невдалому відновленні
- [x] Прогін на локальному стеку записаний у документі (RTO/RPO)

## Implementation plan

Slice: one executable drill, no dashboard and no staging cluster. `infra/pitr`
held only `pitr-verification.sh`, which prints a hardcoded checksum and an
invented RPO without touching Postgres (the T-6008 defect), so the row's check
did not exist. The drill dumps the local database, restores the dump into a
throwaway database it creates and drops, and compares the row count of every
`public` table; any missing table, differing count, or failed restore exits
non-zero. `RTO`/`RPO` are measured, not printed from a constant.

Paths:
- infra/pitr/restore-drill.sh
- infra/pitr/restore-drill.test.mjs
- infra/pitr/README.md

Checks:
- node --test infra/pitr/restore-drill.test.mjs

## Out of scope

- Staging/prod chaos-експерименти й Grafana-дашборд (T-5010)

## Implementation notes

- infra/pitr/restore-drill.sh
- infra/pitr/restore-drill.test.mjs

## QA

- `node --test infra/pitr/restore-drill.test.mjs` exit 0
