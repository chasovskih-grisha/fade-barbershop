// Резерв «до каси» очима клієнта (T-271, SHOP-010/012): створити, побачити
// активні, скасувати. Час життя — 48 годин, якщо не передано інше.
import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ClientSessionGuard, clientSessionOf, type ClientSession } from '../../identity/infrastructure/client-session.guard';
import type { ShopReservationProps } from '../domain/reservation';
import { SHOP_ORDERING_IO, type ReserveDto, type ShopOrderingDeps } from './shop-ordering.dto';
import { toShopHttpError } from './shop-http-errors';

function clientOf(req: { clientSession?: ClientSession }): string {
  const session = clientSessionOf(req as never);
  if (!session) throw new UnauthorizedException('Client session required');
  return session.userId;
}

@Controller('shop/reservations')
@UseGuards(ClientSessionGuard)
export class ShopReservationsController {
  constructor(@Inject(SHOP_ORDERING_IO) private readonly deps: ShopOrderingDeps) {}

  @Post()
  async create(
    @Req() req: { clientSession?: ClientSession },
    @Body() body: ReserveDto
  ): Promise<{ reservationId: string; expiresAt: Date }> {
    try {
      return await this.deps.createReservation.handle({ clientId: clientOf(req), ...body });
    } catch (error) {
      toShopHttpError(error);
    }
  }

  @Get()
  list(@Req() req: { clientSession?: ClientSession }): Promise<ShopReservationProps[]> {
    return this.deps.listReservations.handle(clientOf(req));
  }

  @Post(':id/cancel')
  @HttpCode(HttpStatus.NO_CONTENT)
  async cancel(
    @Req() req: { clientSession?: ClientSession },
    @Param('id') id: string
  ): Promise<void> {
    try {
      await this.deps.cancelReservation.handle(id, clientOf(req));
    } catch (error) {
      toShopHttpError(error);
    }
  }
}
