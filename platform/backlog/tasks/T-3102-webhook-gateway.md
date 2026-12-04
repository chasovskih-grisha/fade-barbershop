# T-3102 · Webhook-шлюз

- **Stage**: M6 (phase 40) · **Tags**: backend, integration · **Complexity**: middle · **Depends on**: T-3100, T-3802
- **StoryPoints**: 15

## What
Webhook система для 3rd-party: календар (Google/Outlook), бухгалтерія (QuickBooks/Xero), CRM (HubSpot/Pipedrive), analytics (GA4/Mixpanel). HMAC підпис, retry policy, dead-letter queue, адмін UI для підписок/фільтрів, тестовий режим.



## Implementation plan

- `apps/api/src/shared/api-gateway/gateway.ts` — Webhook система для 3rd-party: календар (Google/Outlook), бухгалтерія (QuickBooks/Xero), CRM (HubSpot/Pipedrive), analytics (GA4/Mixpanel).
- `apps/api/src/billing/domain/fiscal.gateway.interface.ts` — Webhook система для 3rd-party: календар (Google/Outlook), бухгалтерія (QuickBooks/Xero), CRM (HubSpot/Pipedrive), analytics (GA4/Mixpanel).
- `apps/api/src/billing/domain/acquiring.gateway.interface.ts` — Webhook система для 3rd-party: календар (Google/Outlook), бухгалтерія (QuickBooks/Xero), CRM (HubSpot/Pipedrive), analytics (GA4/Mixpanel).
- `apps/api/src/shared/api-gateway/gateway.spec.ts` — Proves: Webhook система для 3rd-party: календар (Google/Outlook), бухгалтерія (QuickBooks/Xero), CRM (HubSpot/Pipedrive), analytics (GA4/Mixpanel).

Checks:
- `pnpm --filter @fade/api exec jest apps/api/src/shared/api-gateway/gateway.spec.ts`

## QA

- `pnpm --filter @fade/api exec jest apps/api/src/shared/api-gateway/gateway.spec.ts` exit 0

## Why
Інтеграції без polling. Реальний час для зовнішніх систем. Стандартизований контракт.

## Sources
- ADR 0002 (модульний моноліт: зовнішні інтеграції через порти; джерело: README notifications)

## dependencies
> Слайси виділяються при старті задачі; окремі файли підзадач створюються тоді ж за потреби.
