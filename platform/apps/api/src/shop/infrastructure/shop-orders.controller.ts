// Оформлення і «Мої замовлення» (T-274, SHOP-ACC-01): POST /shop/orders —
// друга перевірка стоку, статус `new` без оплати; GET — лише свої; скасування
// до відправки повертає сток.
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
import type { ShopOrderProps } from '../domain/order';
import { SHOP_ORDERING_IO, type PlaceOrderDto, type ShopOrderingDeps } from './shop-ordering.dto';
import { toShopHttpError } from './shop-http-errors';

function clientOf(req: { clientSession?: ClientSession }): string {
  const session = clientSessionOf(req as never);
  if (!session) throw new UnauthorizedException('Client session required');
  return session.userId;
}

@Controller('shop/orders')
@UseGuards(ClientSessionGuard)
export class ShopOrdersController {
  constructor(@Inject(SHOP_ORDERING_IO) private readonly deps: ShopOrderingDeps) {}

  @Post()
  async place(
    @Req() req: { clientSession?: ClientSession },
    @Body() body: PlaceOrderDto
  ): Promise<{ id: string; number: string; status: string }> {
    const delivery =
      body.deliveryKind === 'pickup'
        ? ({ kind: 'pickup', locationId: body.locationId ?? '' } as const)
        : ({ kind: 'nova_poshta', city: body.city ?? '', warehouse: body.warehouse ?? '' } as const);
    try {
      return await this.deps.placeOrder.handle({
        clientId: clientOf(req),
        delivery,
        ...(body.deliveryCost !== undefined ? { deliveryCost: body.deliveryCost } : {}),
      });
    } catch (error) {
      toShopHttpError(error);
    }
  }

  @Get()
  list(@Req() req: { clientSession?: ClientSession }): Promise<ShopOrderProps[]> {
    return this.deps.listOrders.handle(clientOf(req));
  }

  @Post(':id/cancel')
  @HttpCode(HttpStatus.NO_CONTENT)
  async cancel(
    @Req() req: { clientSession?: ClientSession },
    @Param('id') id: string
  ): Promise<void> {
    try {
      await this.deps.cancelOrder.handle(id, clientOf(req));
    } catch (error) {
      toShopHttpError(error);
    }
  }
}
