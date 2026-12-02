// Кошик покупця (T-274): GET /shop/cart, POST/PATCH /shop/cart/lines. Кількість
// 0 у PATCH прибирає позицію — окремого DELETE немає. Сток перевіряється тут
// (перший раз), тож 409 приходить ще до оформлення.
import {
  Body,
  Controller,
  Get,
  Inject,
  Patch,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ClientSessionGuard, clientSessionOf, type ClientSession } from '../../identity/infrastructure/client-session.guard';
import { SHOP_ORDERING_IO, type CartLineDto, type ShopOrderingDeps } from './shop-ordering.dto';
import { toShopHttpError } from './shop-http-errors';
import type { ShopCartProps } from '../domain/cart';

function clientOf(req: { clientSession?: ClientSession }): string {
  const session = clientSessionOf(req as never);
  if (!session) throw new UnauthorizedException('Client session required');
  return session.userId;
}

@Controller('shop/cart')
@UseGuards(ClientSessionGuard)
export class ShopCartController {
  constructor(@Inject(SHOP_ORDERING_IO) private readonly deps: ShopOrderingDeps) {}

  @Get()
  get(@Req() req: { clientSession?: ClientSession }): Promise<ShopCartProps> {
    return this.deps.getCart.handle(clientOf(req));
  }

  @Post('lines')
  async add(
    @Req() req: { clientSession?: ClientSession },
    @Body() body: CartLineDto
  ): Promise<ShopCartProps> {
    try {
      return await this.deps.addToCart.handle({ clientId: clientOf(req), ...body });
    } catch (error) {
      toShopHttpError(error);
    }
  }

  @Patch('lines')
  async change(
    @Req() req: { clientSession?: ClientSession },
    @Body() body: CartLineDto
  ): Promise<ShopCartProps> {
    try {
      return await this.deps.changeCart.handle({ clientId: clientOf(req), ...body });
    } catch (error) {
      toShopHttpError(error);
    }
  }
}
