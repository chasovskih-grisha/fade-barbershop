import { Module } from '@nestjs/common';
import { AdminSessionGuard } from '../../identity/infrastructure/admin-session.guard';
import { PrismaUserRepository } from '../../identity/infrastructure/prisma-adapters';
import { PrismaSessionRepository } from '../../identity/infrastructure/prisma-session-repository';
import { PrismaService } from '../../shared/prisma/prisma.service';
import { PrismaServiceRepository } from './prisma-service.repository';
import { AdminServicesController, ADMIN_SERVICES_IO } from './admin-services.controller';
import { AdminServicesPricesController } from './admin-services-prices.controller';
import { CreateServiceHandler } from '../application/create-service';
import { UpdateServiceHandler } from '../application/update-service';
import { SetServiceActiveHandler } from '../application/set-service-active';
import { ListServicesHandler } from '../application/list-services';
import { ClientServiceBookingsController } from './public-services.controller';
import { RevenueOptimizationController } from './revenue-optimization.controller';
import { ServicesReader } from './public-services.reader';
import { PrismaCatalogAuditRepository } from './prisma-catalog-audit.repository';
import { PublicRecommendedServicesController } from './public-recommended-services.controller';
import { AdminRecommendedServicesController } from './admin-recommended-services.controller';
import { RECOMMENDED_PROVIDERS } from './recommended.providers';

const adminServicesIO = {
  provide: ADMIN_SERVICES_IO,
  useFactory: (...deps: any[]) => ({
    createService: deps[0],
    updateService: deps[1],
    setServiceActive: deps[2],
    listServices: deps[3],
    prisma: deps[4],
    repo: deps[5],
    audit: deps[6],
  }),
  inject: [
    CreateServiceHandler,
    UpdateServiceHandler,
    SetServiceActiveHandler,
    ListServicesHandler,
    PrismaService,
    PrismaServiceRepository,
    PrismaCatalogAuditRepository,
  ],
};

@Module({
  controllers: [
    AdminServicesController,
    AdminServicesPricesController,
    ClientServiceBookingsController,
    RevenueOptimizationController,
    PublicRecommendedServicesController,
    AdminRecommendedServicesController,
  ],
  providers: [
    PrismaService,
    PrismaServiceRepository,
    PrismaCatalogAuditRepository,
    ServicesReader,
    adminServicesIO,
    PrismaSessionRepository,
    PrismaUserRepository,
    // AdminSessionGuard реєструється як APP_GUARD для захисту /admin/* маршрутів
    { provide: AdminSessionGuard, useClass: AdminSessionGuard },
    ...RECOMMENDED_PROVIDERS,
    {
      provide: CreateServiceHandler,
      useFactory: (repo: PrismaServiceRepository) => new CreateServiceHandler(repo),
      inject: [PrismaServiceRepository],
    },
    {
      provide: UpdateServiceHandler,
      useFactory: (repo: PrismaServiceRepository) => new UpdateServiceHandler(repo),
      inject: [PrismaServiceRepository],
    },
    {
      provide: SetServiceActiveHandler,
      useFactory: (repo: PrismaServiceRepository) => new SetServiceActiveHandler(repo),
      inject: [PrismaServiceRepository],
    },
    {
      provide: ListServicesHandler,
      useFactory: (repo: PrismaServiceRepository) => new ListServicesHandler(repo),
      inject: [PrismaServiceRepository],
    },
  ],
  exports: [
    PrismaServiceRepository,
    ServicesReader,
    ...RECOMMENDED_PROVIDERS,
  ],
})
export class ServicesModule {}
