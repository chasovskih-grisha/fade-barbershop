// Prisma-адаптер кошика (T-274): позиції переписуються цілком у транзакції —
// кошик малий, а часткові оновлення дали б розбіжність із агрегатом.
import { Injectable } from '@nestjs/common';
import { uuidv7 } from '@fade/domain-shared';
import { PrismaService } from '../../shared/prisma/prisma.service';
import type { ShopCart } from '../domain/cart';
import type { ShopCartRepository } from '../domain/ports';
import { SHOP_CART_INCLUDE, toShopCart } from './shop-ordering-rows';

@Injectable()
export class PrismaShopCartRepository implements ShopCartRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(cart: ShopCart): Promise<void> {
    const data = cart.propsSnapshot;
    await this.prisma.$transaction(async (tx) => {
      await tx.shopCart.upsert({
        where: { clientId: data.clientId },
        create: { clientId: data.clientId },
        update: {},
      });
      await tx.shopCartLine.deleteMany({ where: { clientId: data.clientId } });
      if (data.lines.length === 0) return;
      await tx.shopCartLine.createMany({
        data: data.lines.map((line) => ({ id: uuidv7(), clientId: data.clientId, ...line })),
      });
    });
  }

  async findByClient(clientId: string): Promise<ShopCart | null> {
    const row = await this.prisma.shopCart.findUnique({
      where: { clientId },
      include: SHOP_CART_INCLUDE,
    });
    return row ? toShopCart(row) : null;
  }

  async clear(clientId: string): Promise<void> {
    await this.prisma.shopCartLine.deleteMany({ where: { clientId } });
  }
}
