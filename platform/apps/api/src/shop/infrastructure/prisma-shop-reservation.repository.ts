// Prisma-адаптер резервів «до каси» (T-271). Прострочені шукаються запитом
// (status + expiresAt), тож прибирання не сканує всі резерви в пам'яті.
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../shared/prisma/prisma.service';
import type { ShopReservationRepository } from '../domain/ports';
import type { ShopReservation } from '../domain/reservation';
import { toShopReservation } from './shop-ordering-rows';

@Injectable()
export class PrismaShopReservationRepository implements ShopReservationRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(reservation: ShopReservation): Promise<void> {
    const data = reservation.propsSnapshot;
    await this.prisma.shopReservation.upsert({
      where: { id: data.id },
      create: {
        id: data.id,
        clientId: data.clientId,
        variantId: data.variantId,
        locationId: data.locationId,
        quantity: data.quantity,
        status: data.status,
        createdAt: data.createdAt,
        expiresAt: data.expiresAt,
        closedAt: data.closedAt,
      },
      update: { status: data.status, closedAt: data.closedAt },
    });
  }

  async findById(id: string): Promise<ShopReservation | null> {
    const row = await this.prisma.shopReservation.findUnique({ where: { id } });
    return row ? toShopReservation(row) : null;
  }

  async findActiveByClient(clientId: string): Promise<ShopReservation[]> {
    const rows = await this.prisma.shopReservation.findMany({
      where: { clientId, status: 'active' },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map(toShopReservation);
  }

  async findExpired(now: Date): Promise<ShopReservation[]> {
    const rows = await this.prisma.shopReservation.findMany({
      where: { status: 'active', expiresAt: { lte: now } },
      orderBy: { expiresAt: 'asc' },
    });
    return rows.map(toShopReservation);
  }
}
