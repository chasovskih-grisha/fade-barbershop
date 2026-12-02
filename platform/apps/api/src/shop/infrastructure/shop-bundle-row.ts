// Мапінг рядків Prisma → агрегат `ShopBundle` (T-3402). Як і для товару, файл
// лише перекладає рядок у домен: інваріанти набору перевіряє агрегат, не SQL.
import { Prisma } from '@prisma/client';
import { ShopBundle, assertBundleKind } from '../domain/bundle';

export const SHOP_BUNDLE_INCLUDE = {
  items: { orderBy: { createdAt: 'asc' } },
} satisfies Prisma.ShopBundleInclude;

export type ShopBundleRow = Prisma.ShopBundleGetPayload<{ include: typeof SHOP_BUNDLE_INCLUDE }>;

export function toShopBundle(row: ShopBundleRow): ShopBundle {
  return ShopBundle.restore({
    id: row.id,
    name: row.name,
    kind: assertBundleKind(row.kind),
    price: row.price,
    active: row.active,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    items: row.items.map((item) => ({
      variantId: item.variantId,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    })),
  });
}
