// Каса й прибирання резервів (T-271, SHOP-012): «видано» на касі та ручний
// прогін прибирання. Автоматично те саме робить ShopReservationExpiryWorker.
import {
  Controller,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AdminSessionGuard } from '../../identity/infrastructure/admin-session.guard';
import { SHOP_ORDERING_IO, type ShopOrderingDeps } from './shop-ordering.dto';
import { toShopHttpError } from './shop-http-errors';

@Controller('admin/shop/reservations')
@UseGuards(AdminSessionGuard)
export class AdminShopReservationsController {
  constructor(@Inject(SHOP_ORDERING_IO) private readonly deps: ShopOrderingDeps) {}

  @Post(':id/pick-up')
  @HttpCode(HttpStatus.NO_CONTENT)
  async pickUp(@Param('id') id: string): Promise<void> {
    try {
      await this.deps.pickUpReservation.handle(id);
    } catch (error) {
      toShopHttpError(error);
    }
  }

  @Post('expire')
  async expire(): Promise<{ expired: number }> {
    return this.deps.sweepReservations.handle();
  }
}
