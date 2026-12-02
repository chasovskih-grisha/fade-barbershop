# T-4617b · Кнопка на сайті і в застосунку

- **Stage**: M2 (phase 6) · **Tags**: frontend, scheduling · **Complexity**: middle · **Depends on**: T-4617a, T-072, T-032
- **StoryPoints**: 5

## What

Поставити дію на завершений візит у двох місцях, де клієнт його бачить.

- Кабінет сайту, минулі візити: кнопка «Записатися знову». Веде у флоу з передзаповненням зі слайсу a.
- application, картка минулого візиту: та сама дія і той самий флоу запису, не окремий майстер.
- Майбутній візит кнопки не показує.
- Якщо відповідь позначила частину нечинною, флоу відкривається на першому кроці, який треба обрати, і коротко каже, що змінилося («барбер більше не виконує цю послугу»). Порожньої помилки none.
- Партія без підтримки передзаповнення пакета кнопку ховає, а не створює запис на одну ногу.

## Why

Намір у API ніхто не натисне. Два продукти мають виглядати як одна дія, інакше сайт і application знову розійдуться в тому, що таке «той самий запис».

## Sources

- `docs/client-screens.md` §4
- T-4617a; T-032 (кабінет); T-072 (мої візити)
- ADR 0019

## Done

- [ ] Завершений візит на сайті і в застосунку має кнопку
- [ ] Майбутній візит її не має
- [ ] Перехід відкриває флоу зі збереженими чинними полями
- [ ] Нечинне поле показано кроком вибору, не падінням
- [ ] Tests обох поверхонь: чинний візит, нечинний барбер, майбутній візит

## Risks

- [ ] **Два флоу.** application не збирає власну форму слота. Він відкриває той самий Scenario запису, що вже є
- [ ] **Ціна на кнопці.** Якщо кнопку підписано сумою, це поточна ціна. Минула сума візиту на кнопці не стоїть

## Розмежування

- Запит наміру — **T-4617a**
- Відгук після візиту — phase 12, кнопка поруч не замінює його

## Implementation plan

Paths:
- apps/web/src/app/account/appointments/BookAgainButton.tsx
- apps/web/src/app/account/appointments/book-again.ts
- apps/web/src/app/booking/useBookAgainPrefill.ts
- apps/web/src/app/account/appointments/__tests__/book-again-button.test.tsx
- apps/web/src/app/account/appointments/__tests__/book-again.test.ts
- apps/web/src/app/booking/__tests__/book-again-prefill.test.ts

Checks:
- pnpm --filter @fade/web exec jest --runTestsByPath "$PWD/apps/web/src/app/account/appointments/__tests__/book-again-button.test.tsx" "$PWD/apps/web/src/app/account/appointments/__tests__/book-again.test.ts" "$PWD/apps/web/src/app/booking/__tests__/book-again-prefill.test.ts"

## QA

- `pnpm --filter @fade/web exec jest --runTestsByPath "$PWD/apps/web/src/app/account/appointments/__tests__/book-again-button.test.tsx" "$PWD/apps/web/src/app/account/appointments/__tests__/book-again.test.ts" "$PWD/apps/web/src/app/booking/__tests__/book-again-prefill.test.ts"` exit 0
