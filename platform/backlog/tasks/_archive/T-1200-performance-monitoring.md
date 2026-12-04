# T-1200 · Моніторинг продуктивності (15/15)

- **Етап**: M5 (фаза 30) · **Теги**: infra, devops, high-risk · **Складність**: senior · **Залежності**: T-300, T-302
- **StoryPoints**: 15

## Що
Додати метрики: CPU, пам'ять, DB з'єднання, HTTP-запити, queue довжини. Графіки в Grafana, алерти в Slack/email. Інтеграція з Prometheus.

## Навіщо
Запобіг падінь сервісу. Моніторинг для SLA. Дані для оптимізації.

## Джерела вимог
- ADR 0031 (моніторинг)
- `docs/monitoring.md`

## Залежності
- T-1200a (Prometheus)
- T-1200b (Grafana)
- T-1200c (алерти)

## Implementation plan

- `docs/monitoring.md` — Carry out the work this task describes.

Checks:
- `pnpm docs:validate`

## QA

- `pnpm docs:validate` exit 0

