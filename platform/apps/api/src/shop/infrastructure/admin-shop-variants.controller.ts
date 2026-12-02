// Варіанти товару і сток по локаціях (T-270) — окремий контролер, щоб кожен
// файл лишався однією вузькою темою адмінки.
import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Inject,
  NotFoundException,
  Param,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import { InvalidShopProductError } from '../domain/product';
import { ShopProductNotFoundError } from '../application/shop-errors';
import { ADMIN_SHOP_PRODUCTS_IO } from './admin-shop-products.dto';
import type { AdminShopProductsDeps, StockDto, VariantChangesDto, VariantDto } from './admin-shop-products.dto';

function toHttpError(error: unknown): never {
  if (error instanceof ShopProductNotFoundError) throw new NotFoundException(error.message);
  if (error instanceof InvalidShopProductError) throw new BadRequestException(error.message);
  throw error;
}

@Controller('admin/shop/products')
export class AdminShopVariantsController {
  constructor(@Inject(ADMIN_SHOP_PRODUCTS_IO) private readonly deps: AdminShopProductsDeps) {}

  @Post(':id/variants')
  async create(
    @Param('id') id: string,
    @Body() body: VariantDto
  ): Promise<{ variantId: string }> {
    try {
      return await this.deps.addVariant.handle({ productId: id, ...body });
    } catch (error) {
      toHttpError(error);
    }
  }

  @Patch(':id/variants/:variantId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async update(
    @Param('id') id: string,
    @Param('variantId') variantId: string,
    @Body() body: VariantChangesDto
  ): Promise<void> {
    try {
      await this.deps.updateVariant.handle({ productId: id, variantId, ...body });
    } catch (error) {
      toHttpError(error);
    }
  }

  @Put(':id/variants/:variantId/stock')
  async putStock(
    @Param('id') id: string,
    @Param('variantId') variantId: string,
    @Body() body: StockDto
  ): Promise<{ quantity: number }> {
    try {
      return await this.deps.setStock.handle({
        productId: id,
        variantId,
        locationId: body.locationId,
        quantity: body.quantity,
      });
    } catch (error) {
      toHttpError(error);
    }
  }
}
