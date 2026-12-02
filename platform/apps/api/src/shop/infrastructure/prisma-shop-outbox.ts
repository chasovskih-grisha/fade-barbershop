// Outbox магазину (T-271/T-274, SHOP-013): події пишуться в OutboxMessage тією
// самою транзакцією, що й агрегат, якщо виклик усередині неї (currentDb).
import { Injectable } from '@nestjs/common';
import { uuidv7 } from '@fade/domain-shared';
import type { Prisma } from '@prisma/client';
import { currentDb } from '../../shared/prisma/prisma-context';
import { PrismaService } from '../../shared/prisma/prisma.service';
import type { ShopOutbox } from '../domain/ports';
import type { ShopEvent } from '../domain/shop-events';

@Injectable()
export class PrismaShopOutbox implements ShopOutbox {
  constructor(private readonly prisma: PrismaService) {}

  async append(events: ShopEvent[]): Promise<void> {
    if (events.length === 0) return;
    const db = currentDb() ?? (this.prisma as unknown as Prisma.TransactionClient);
    await db.outboxMessage.createMany({
      data: events.map((event) => ({
        id: uuidv7(),
        aggregateType: 'shop',
        aggregateId: event.aggregateId,
        type: event.type,
        payload: event.payload as Prisma.InputJsonValue,
      })),
    });
  }
}
