-- T-4300b follow-up: Payment з'явився після 20261120000000_uuid_v7_primary_keys,
-- тож його ключі лишились text, хоч код генерує їх через uuidv7() (ADR 0021).
-- Легасі-рядки дев-бази з читабельними id не кастуються — пересіяти
-- (`pnpm --filter @fade/api seed:e2e`), як і для попередньої uuid-міграції.

ALTER TABLE "Payment" ALTER COLUMN "id" TYPE UUID USING "id"::uuid;
ALTER TABLE "Payment" ALTER COLUMN "orderId" TYPE UUID USING "orderId"::uuid;
