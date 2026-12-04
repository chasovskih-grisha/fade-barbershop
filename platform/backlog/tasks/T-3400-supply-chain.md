# T-3400 · Ланцюг постачання

- **Stage**: M6 (phase 40) · **Tags**: backend, retail, integration · **Complexity**: middle · **Depends on**: T-270, T-276
- **StoryPoints**: 18

## What
Постачальники: CRUD, договори, прайс-листи, лід-тайми, MOQ. Замовлення: PO (purchase orders), сканування штрих-кодів, партії, терміни поставки. Переміщення між локаціями: передано/отримано, інвентаризація в процесі. Тригери автозамовлення при min stock.



## Implementation plan

- `docs/supply-chain.md` — Постачальники: CRUD, договори, прайс-листи, лід-тайми, MOQ.
- `agents/roles/backend-developer/domains/shop.md` — Постачальники: CRUD, договори, прайс-листи, лід-тайми, MOQ.

Checks:
- `pnpm docs:validate`

## QA

- `pnpm docs:validate` exit 0

## Why
Уникнення out-of-stock. Оптимізація закупівлей. Контроль маржі. Мульти-локація.

## Sources
- docs/supply-chain.md — фантом 2026-09-22: файл ніколи не існував; джерело приймається на старті задачі
- `shop.md` §Inventory

## dependencies
> Слайси виділяються при старті задачі; окремі файли підзадач створюються тоді ж за потреби.
