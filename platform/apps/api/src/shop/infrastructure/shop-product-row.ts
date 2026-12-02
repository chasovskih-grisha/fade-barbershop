// Мапінг рядків Prisma → агрегат `ShopProduct` (T-270). Один файл на межу,
// як `service-row.ts` у catalog: репозиторій лишається запитами.
import { Prisma } from '@prisma/client';
import { assertBarcode } from '../domain/barcode';
import { assertProductKind, assertProductSeason } from '../domain/catalog-kinds';
import { assertCost } from '../domain/margin';
import { ShopProduct } from '../domain/product';

export const SHOP_PRODUCT_INCLUDE = {
  variants: { include: { stockItems: true }, orderBy: { createdAt: 'asc' } },
} satisfies Prisma.ProductInclude;

export type ShopProductRow = Prisma.ProductGetPayload<{ include: typeof SHOP_PRODUCT_INCLUDE }>;

export function toShopProduct(row: ShopProductRow): ShopProduct {
  return ShopProduct.restore({
    id: row.id,
    name: row.name,
    description: row.description,
    brand: row.brand,
    category: row.category,
    kind: assertProductKind(row.kind),
    season: assertProductSeason(row.season),
    photoUrl: row.photoUrl,
    active: row.active,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    variants: row.variants.map((variant) => ({
      id: variant.id,
      name: variant.name,
      sku: variant.sku,
      price: variant.price,
      barcode: variant.barcode ? assertBarcode(variant.barcode) : null,
      cost: variant.cost === null ? null : assertCost(variant.cost),
      active: variant.active,
      createdAt: variant.createdAt,
      updatedAt: variant.updatedAt,
      stock: variant.stockItems.map((item) => ({
        locationId: item.locationId,
        quantity: item.quantity,
      })),
    })),
  });
}
