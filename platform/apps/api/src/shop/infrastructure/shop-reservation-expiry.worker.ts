// Прибирання прострочених резервів (T-271, SHOP-011): інтервал 60 с — та сама
// механіка, що в ErasureWorker, бо @nestjs/schedule у проєкті немає. Помилка не
// валить процес: наступний тік спробує знову. Вимкнути —
// SHOP_RESERVATION_WORKER_DISABLED=true.
import { Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { ShopReservationSweep } from '../application/reservation-sweep';

const INTERVAL_MS = 60_000;

@Injectable()
export class ShopReservationExpiryWorker implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger('ShopReservationExpiryWorker');
  private timer?: NodeJS.Timeout;

  constructor(private readonly sweep: ShopReservationSweep) {}

  onModuleInit(): void {
    if (process.env.SHOP_RESERVATION_WORKER_DISABLED === 'true') return;
    this.timer = setInterval(() => {
      void this.sweep.handle().catch((error: unknown) => {
        this.logger.error(error instanceof Error ? error.message : String(error));
      });
    }, INTERVAL_MS);
    this.timer.unref?.();
  }

  onModuleDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }
}
