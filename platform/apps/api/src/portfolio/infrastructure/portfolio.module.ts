// T-190 / T-4455: HTTP-поверхня галереї (публічна, барбер, адмін) на одному
// застосуванні домену. Сховище in-memory, доки в `prisma/schema.prisma` немає
// моделей галереї — порт `PortfolioRepository` готовий під Prisma-адаптер.
import { Module } from '@nestjs/common';
import { PrismaService } from '../../shared/prisma/prisma.service';
import { AdminSessionGuard } from '../../identity/infrastructure/admin-session.guard';
import { PrismaUserRepository } from '../../identity/infrastructure/prisma-adapters';
import { PrismaSessionRepository } from '../../identity/infrastructure/prisma-session-repository';
import {
  AdminPortfolioController,
  BarberPortfolioController,
  PublicPortfolioController,
} from './portfolio.controller';
import {
  InMemoryPortfolioRepository,
  PORTFOLIO_REPOSITORY,
  PortfolioService,
} from '../application/portfolio.service';

@Module({
  controllers: [PublicPortfolioController, BarberPortfolioController, AdminPortfolioController],
  providers: [
    // Адмінські маршрути захищає shared AdminSessionGuard: Nest резолвить його
    // в контексті цього модуля, тож його залежності реєструємо локально
    // (спільного @Global PrismaModule немає — як у ProfileRoutingModule).
    PrismaService,
    PrismaSessionRepository,
    PrismaUserRepository,
    { provide: AdminSessionGuard, useClass: AdminSessionGuard },
    PortfolioService,
    {
      provide: PORTFOLIO_REPOSITORY,
      useFactory: () => new InMemoryPortfolioRepository(),
    },
  ],
  exports: [PortfolioService, PORTFOLIO_REPOSITORY],
})
export class PortfolioModule {}
