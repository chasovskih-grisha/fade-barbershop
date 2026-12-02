// ContentModule — збірка context content (MNG-ADM-17): use cases зв'язуються з
// Prisma, годинником, ID і outbox. Транзакція = один use case.

import { Module } from '@nestjs/common';
import { AdminSessionGuard } from '../../identity/infrastructure/admin-session.guard';
import { PrismaUserRepository } from '../../identity/infrastructure/prisma-adapters';
import { PrismaSessionRepository } from '../../identity/infrastructure/prisma-session-repository';
import { PrismaClient } from '@prisma/client';
import { PrismaService } from '../../shared/prisma/prisma.service';
import { PrismaUnitOfWork } from '../../shared/prisma/prisma-context';
import { SystemClock } from '../../locations/infrastructure/system-clock';
import { UuidIdGenerator } from '../../locations/infrastructure/uuid-id-generator';
import { PrismaArticleRepository } from './prisma-article.repository';
import { PrismaSeoBlockRepository } from './prisma-seo-block.repository';
import { PrismaContentOutbox } from './prisma-content-outbox';
import { PublicContentController } from './public-content.controller';
import { AdminContentController } from './admin-content.controller';
import { AdminArticlePreviewController } from './admin-article-preview.controller';
import { PreviewArticleHandler } from '../application/preview-article';
import { SeoBlockController } from './seo-block.controller';
import { GetSeoBlockUseCase } from '../application/get-seo-block';
import { UpdateSeoBlockUseCase } from '../application/update-seo-block';
import { contentUseCaseProviders } from './content-use-case.providers';

@Module({
  controllers: [
    PublicContentController,
    AdminContentController,
    AdminArticlePreviewController,
    SeoBlockController,
  ],
  providers: [
    PrismaService,
    PreviewArticleHandler,
    { provide: PrismaClient, useExisting: PrismaService },
    PrismaUnitOfWork,
    PrismaArticleRepository,
    { provide: 'ArticleRepository', useExisting: PrismaArticleRepository },
    PrismaSeoBlockRepository,
    { provide: 'SeoBlockRepository', useExisting: PrismaSeoBlockRepository },
    PrismaContentOutbox,
    SystemClock,
    UuidIdGenerator,
    GetSeoBlockUseCase,
    UpdateSeoBlockUseCase,
    PrismaSessionRepository,
    PrismaUserRepository,
    // AdminSessionGuard реєструється як APP_GUARD для захисту /admin/* маршрутів
    { provide: AdminSessionGuard, useClass: AdminSessionGuard },
    ...contentUseCaseProviders,
  ],
  exports: [PrismaArticleRepository, PrismaSeoBlockRepository],
})
export class ContentModule {}
