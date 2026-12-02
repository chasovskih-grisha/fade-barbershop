// Адмін-API бандлів магазину (T-3402): список, створення й видимість набору.
// Ціну позицій призначає домен, тож контролер лише перекладає помилки в HTTP.
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  NotFoundException,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import type { ShopBundleProps } from '../domain/bundle';
import { InvalidShopProductError } from '../domain/product-rules';
import { ShopBundleNotFoundError } from '../application/bundles';
import { ShopProductNotFoundError } from '../application/shop-errors';
import { ADMIN_SHOP_BUNDLES_IO } from './admin-shop-bundles.dto';
import type { AdminShopBundlesDeps, CreateBundleDto } from './admin-shop-bundles.dto';

function toHttpError(error: unknown): never {
  if (error instanceof ShopBundleNotFoundError) throw new NotFoundException(error.message);
  if (error instanceof ShopProductNotFoundError) throw new NotFoundException(error.message);
  if (error instanceof InvalidShopProductError) throw new BadRequestException(error.message);
  throw error;
}

@Controller('admin/shop/bundles')
export class AdminShopBundlesController {
  constructor(@Inject(ADMIN_SHOP_BUNDLES_IO) private readonly deps: AdminShopBundlesDeps) {}

  @Get()
  list(): Promise<ShopBundleProps[]> {
    return this.deps.listBundles.handle();
  }

  @Post()
  async create(@Body() body: CreateBundleDto): Promise<{ id: string }> {
    try {
      return await this.deps.createBundle.handle(body);
    } catch (error) {
      toHttpError(error);
    }
  }

  @Patch(':id/active')
  @HttpCode(HttpStatus.NO_CONTENT)
  async setActive(@Param('id') id: string, @Body() body: { active: boolean }): Promise<void> {
    try {
      await this.deps.setActive.handle(id, body.active);
    } catch (error) {
      toHttpError(error);
    }
  }
}
