// Prisma-адаптер замовлень (T-274). Списання стоку умовне —
// `updateMany ... quantity >= n` у транзакції разом із замовленням, тож двоє
// покупців останньої одиниці не можуть обидва виграти (SHOP-020).
import { Injectable } from '@nestjs/common';
import { uuidv7 } from '@fade/domain-shared';
import { PrismaService } from '../../shared/prisma/prisma.service';
import type { ShopOrder } from '../domain/order';
import type { ShopOrderRepository } from '../domain/ports';
import { ShopStockUnavailableError } from '../application/shop-errors';
import { SHOP_ORDER_INCLUDE, toShopOrder } from './shop-ordering-rows';

@Injectable()
export class PrismaShopOrderRepository implements ShopOrderRepository {
  constructor(private readonly prisma: PrismaService) {}

  async place(
    order: ShopOrder,
    deductions: Array<{ variantId: string; locationId: string; quantity: number }>
  ): Promise<void> {
    const data = order.propsSnapshot;
    await this.prisma.$transaction(async (tx) => {
      for (const line of deductions) await this.takeStock(tx, line);
      await tx.shopOrder.create({
        data: {
          id: data.id,
          number: data.number,
          clientId: data.clientId,
          status: data.status,
          deliveryKind: data.delivery.kind,
          locationId: data.delivery.kind === 'pickup' ? data.delivery.locationId : null,
          city: data.delivery.kind === 'nova_poshta' ? data.delivery.city : null,
          warehouse: data.delivery.kind === 'nova_poshta' ? data.delivery.warehouse : null,
          deliveryCost: data.deliveryCost,
          total: data.total,
          lines: {
            create: data.lines.map((line) => ({
              id: uuidv7(),
              variantId: line.variantId,
              locationId: line.locationId,
              name: line.name,
              sku: line.sku,
              quantity: line.quantity,
              unitPrice: line.unitPrice,
            })),
          },
        },
      });
    });
  }

  async save(order: ShopOrder): Promise<void> {
    const data = order.propsSnapshot;
    await this.prisma.shopOrder.update({
      where: { id: data.id },
      data: { status: data.status, trackNumber: data.trackNumber, total: data.total },
    });
  }

  async cancel(order: ShopOrder): Promise<void> {
    const data = order.propsSnapshot;
    await this.prisma.$transaction(async (tx) => {
      for (const line of data.lines) {
        await tx.stockItem.updateMany({
          where: { variantId: line.variantId, locationId: line.locationId },
          data: { quantity: { increment: line.quantity } },
        });
      }
      await tx.shopOrder.update({ where: { id: data.id }, data: { status: data.status } });
    });
  }

  async findById(id: string): Promise<ShopOrder | null> {
    const row = await this.prisma.shopOrder.findUnique({ where: { id }, include: SHOP_ORDER_INCLUDE });
    return row ? toShopOrder(row) : null;
  }

  async findByClient(clientId: string): Promise<ShopOrder[]> {
    const rows = await this.prisma.shopOrder.findMany({
      where: { clientId },
      include: SHOP_ORDER_INCLUDE,
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(toShopOrder);
  }

  private async takeStock(
    tx: Pick<PrismaService, 'stockItem'>,
    line: { variantId: string; locationId: string; quantity: number }
  ): Promise<void> {
    const updated = await tx.stockItem.updateMany({
      where: {
        variantId: line.variantId,
        locationId: line.locationId,
        quantity: { gte: line.quantity },
      },
      data: { quantity: { decrement: line.quantity } },
    });
    if (updated.count > 0) return;
    const stock = await tx.stockItem.findUnique({
      where: { variantId_locationId: { variantId: line.variantId, locationId: line.locationId } },
    });
    throw new ShopStockUnavailableError({
      variantId: line.variantId,
      locationId: line.locationId,
      requested: line.quantity,
      available: stock?.quantity ?? 0,
    });
  }
}
