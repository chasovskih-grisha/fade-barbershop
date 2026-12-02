// Запис агрегата товару в Prisma (T-270, T-3402): товар, варіанти й сток однією
// транзакцією. Окремий файл, щоб репозиторій лишався читанням і запитами.
import type { Prisma } from '@prisma/client';
import { uuidv7 } from '@fade/domain-shared';
import type { ShopProductProps } from '../domain/product';

export async function writeShopProduct(
  tx: Prisma.TransactionClient,
  data: ShopProductProps
): Promise<void> {
  const card = {
    name: data.name,
    description: data.description,
    brand: data.brand,
    category: data.category,
    kind: data.kind,
    season: data.season,
    photoUrl: data.photoUrl,
    active: data.active,
  };
  await tx.product.upsert({
    where: { id: data.id },
    create: { id: data.id, ...card },
    update: card,
  });
  for (const variant of data.variants) {
    const fields = {
      name: variant.name,
      sku: variant.sku,
      price: variant.price,
      barcode: variant.barcode?.value ?? null,
      cost: variant.cost,
      active: variant.active,
    };
    await tx.productVariant.upsert({
      where: { id: variant.id },
      create: { id: variant.id, productId: data.id, ...fields },
      update: fields,
    });
    for (const level of variant.stock) {
      await tx.stockItem.upsert({
        where: { variantId_locationId: { variantId: variant.id, locationId: level.locationId } },
        create: {
          id: uuidv7(),
          variantId: variant.id,
          locationId: level.locationId,
          quantity: level.quantity,
        },
        update: { quantity: level.quantity },
      });
    }
  }
}
