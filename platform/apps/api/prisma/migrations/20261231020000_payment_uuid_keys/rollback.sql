-- Відкат: ключі Payment повертаються до text (uuid каститься в text без втрат).
ALTER TABLE "Payment" ALTER COLUMN "orderId" TYPE TEXT USING "orderId"::text;
ALTER TABLE "Payment" ALTER COLUMN "id" TYPE TEXT USING "id"::text;
