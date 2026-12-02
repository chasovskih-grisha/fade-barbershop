// Prisma-адаптер сховища бандлів (T-3402). Набір і його позиції пишуться однією
// транзакцією; позиції, яких більше немає в агрегаті, видаляються, а не
// лишаються сиротами в кошику вітрини.
import { Injectable } from '@nestjs/common';
import { uuidv7 } from '@fade/domain-shared';
import { PrismaService } from '../../shared/prisma/prisma.service';
import type { ShopBundle } from '../domain/bundle';
import type { ShopBundleRepository } from '../domain/ports';
import { SHOP_BUNDLE_INCLUDE, toShopBundle } from './shop-bundle-row';

@Injectable()
export class PrismaShopBundleRepository implements ShopBundleRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(bundle: ShopBundle): Promise<void> {
    const data = bundle.propsSnapshot;
    await this.prisma.$transaction(async (tx) => {
      await tx.shopBundle.upsert({
        where: { id: data.id },
        create: { id: data.id, name: data.name, kind: data.kind, price: data.price },
        update: { name: data.name, kind: data.kind, price: data.price, active: data.active },
      });
      await tx.shopBundleItem.deleteMany({
        where: {
          bundleId: data.id,
          variantId: { notIn: data.items.map((item) => item.variantId) },
        },
      });
      for (const item of data.items) {
        await tx.shopBundleItem.upsert({
          where: { bundleId_variantId: { bundleId: data.id, variantId: item.variantId } },
          create: {
            id: uuidv7(),
            bundleId: data.id,
            variantId: item.variantId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
          },
          update: { quantity: item.quantity, unitPrice: item.unitPrice },
        });
      }
    });
  }

  async findById(id: string): Promise<ShopBundle | null> {
    const row = await this.prisma.shopBundle.findUnique({
      where: { id },
      include: SHOP_BUNDLE_INCLUDE,
    });
    return row ? toShopBundle(row) : null;
  }

  async findAll(): Promise<ShopBundle[]> {
    const rows = await this.prisma.shopBundle.findMany({
      include: SHOP_BUNDLE_INCLUDE,
      orderBy: { createdAt: 'asc' },
    });
    return rows.map(toShopBundle);
  }
}
