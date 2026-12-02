-- T-3402: каталог магазину — види й сезони товару, штрих-коди, собівартість
-- і бандли. Expand-only: нові колонки з дефолтами й нові таблиці, наявні рядки
-- не змінюються, старі інстанси API читають схему як раніше (ADR 0021).
ALTER TABLE "Product" ADD COLUMN "kind" TEXT NOT NULL DEFAULT 'physical';
ALTER TABLE "Product" ADD COLUMN "season" TEXT NOT NULL DEFAULT 'all_year';

ALTER TABLE "ProductVariant" ADD COLUMN "barcode" TEXT;
ALTER TABLE "ProductVariant" ADD COLUMN "cost" INTEGER;

CREATE UNIQUE INDEX "ProductVariant_barcode_key" ON "ProductVariant"("barcode");

CREATE TABLE "ShopBundle" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "kind" TEXT NOT NULL DEFAULT 'set',
    "price" INTEGER NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "ShopBundle_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ShopBundleItem" (
    "id" UUID NOT NULL,
    "bundleId" UUID NOT NULL,
    "variantId" UUID NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unitPrice" INTEGER NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ShopBundleItem_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ShopBundleItem_bundleId_variantId_key" ON "ShopBundleItem"("bundleId", "variantId");
CREATE INDEX "ShopBundleItem_variantId_idx" ON "ShopBundleItem"("variantId");

ALTER TABLE "ShopBundleItem" ADD CONSTRAINT "ShopBundleItem_bundleId_fkey"
    FOREIGN KEY ("bundleId") REFERENCES "ShopBundle"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ShopBundleItem" ADD CONSTRAINT "ShopBundleItem_variantId_fkey"
    FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
