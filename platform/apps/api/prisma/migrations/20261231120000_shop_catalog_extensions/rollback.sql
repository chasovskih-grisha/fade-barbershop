-- Відкат T-3402: спершу позиції наборів, потім самі набори, далі індекси й
-- колонки. Порядок зворотний до migration.sql, щоб не лишити висячих FK.
DROP TABLE IF EXISTS "ShopBundleItem";
DROP TABLE IF EXISTS "ShopBundle";

DROP INDEX IF EXISTS "ProductVariant_barcode_key";
ALTER TABLE "ProductVariant" DROP COLUMN IF EXISTS "cost";
ALTER TABLE "ProductVariant" DROP COLUMN IF EXISTS "barcode";
ALTER TABLE "Product" DROP COLUMN IF EXISTS "season";
ALTER TABLE "Product" DROP COLUMN IF EXISTS "kind";
