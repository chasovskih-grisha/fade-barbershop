-- T-271/T-274: резерв «до каси», кошик і замовлення магазину.
-- Expand-only: нові таблиці, товари й сток (T-270) не змінюються.
CREATE TABLE "ShopReservation" (
    "id" UUID NOT NULL,
    "clientId" UUID NOT NULL,
    "variantId" UUID NOT NULL,
    "locationId" UUID NOT NULL,
    "quantity" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMPTZ NOT NULL,
    "closedAt" TIMESTAMPTZ,

    CONSTRAINT "ShopReservation_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ShopCart" (
    "clientId" UUID NOT NULL,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "ShopCart_pkey" PRIMARY KEY ("clientId")
);

CREATE TABLE "ShopCartLine" (
    "id" UUID NOT NULL,
    "clientId" UUID NOT NULL,
    "variantId" UUID NOT NULL,
    "locationId" UUID NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unitPrice" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "sku" TEXT NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ShopCartLine_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ShopOrder" (
    "id" UUID NOT NULL,
    "number" TEXT NOT NULL,
    "clientId" UUID NOT NULL,
    "status" TEXT NOT NULL,
    "deliveryKind" TEXT NOT NULL,
    "locationId" UUID,
    "city" TEXT,
    "warehouse" TEXT,
    "deliveryCost" INTEGER NOT NULL DEFAULT 0,
    "total" INTEGER NOT NULL,
    "trackNumber" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "ShopOrder_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ShopOrderLine" (
    "id" UUID NOT NULL,
    "orderId" UUID NOT NULL,
    "variantId" UUID NOT NULL,
    "locationId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "sku" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unitPrice" INTEGER NOT NULL,

    CONSTRAINT "ShopOrderLine_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ShopReservation_status_expiresAt_idx" ON "ShopReservation"("status", "expiresAt");
CREATE INDEX "ShopReservation_clientId_status_idx" ON "ShopReservation"("clientId", "status");
CREATE INDEX "ShopReservation_variantId_idx" ON "ShopReservation"("variantId");
CREATE UNIQUE INDEX "ShopCartLine_clientId_variantId_locationId_key" ON "ShopCartLine"("clientId", "variantId", "locationId");
CREATE UNIQUE INDEX "ShopOrder_number_key" ON "ShopOrder"("number");
CREATE INDEX "ShopOrder_clientId_createdAt_idx" ON "ShopOrder"("clientId", "createdAt");
CREATE INDEX "ShopOrderLine_orderId_idx" ON "ShopOrderLine"("orderId");

ALTER TABLE "ShopCartLine" ADD CONSTRAINT "ShopCartLine_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "ShopCart"("clientId") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ShopOrderLine" ADD CONSTRAINT "ShopOrderLine_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "ShopOrder"("id") ON DELETE CASCADE ON UPDATE CASCADE;
