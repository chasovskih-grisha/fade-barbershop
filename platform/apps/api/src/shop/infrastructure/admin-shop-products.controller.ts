// Адмін-CRUD товарів магазину (T-270): список, форма, видимість і фото.
// Варіанти й сток — окремий контролер. Доменні помилки → 400, відсутній
// товар → 404; прямих Prisma-викликів тут немає.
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
  Put,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { InvalidShopProductError, type ShopProductProps } from '../domain/product';
import { ShopPhotoMissingError, ShopProductNotFoundError } from '../application/shop-errors';
import { ADMIN_SHOP_PRODUCTS_IO } from './admin-shop-products.dto';
import type { AdminShopProductsDeps, CreateProductDto, ProductDetailsDto } from './admin-shop-products.dto';

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

function toHttpError(error: unknown): never {
  if (error instanceof ShopProductNotFoundError) throw new NotFoundException(error.message);
  if (error instanceof ShopPhotoMissingError) throw new BadRequestException(error.message);
  if (error instanceof InvalidShopProductError) throw new BadRequestException(error.message);
  throw error;
}

@Controller('admin/shop/products')
export class AdminShopProductsController {
  constructor(@Inject(ADMIN_SHOP_PRODUCTS_IO) private readonly deps: AdminShopProductsDeps) {}

  @Get()
  list(): Promise<ShopProductProps[]> {
    return this.deps.listProducts.handle('admin');
  }

  @Get(':id')
  async get(@Param('id') id: string): Promise<ShopProductProps> {
    const product = await this.deps.repo.findById(id);
    if (!product) throw new NotFoundException(new ShopProductNotFoundError(id).message);
    return product.propsSnapshot;
  }

  @Post()
  async create(@Body() body: CreateProductDto): Promise<{ id: string }> {
    try {
      return await this.deps.createProduct.handle(body);
    } catch (error) {
      toHttpError(error);
    }
  }

  @Patch(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async update(@Param('id') id: string, @Body() body: ProductDetailsDto): Promise<void> {
    try {
      await this.deps.updateProduct.handle({ id, ...body });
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

  @Put(':id/photo')
  @UseInterceptors(
    FileInterceptor('photo', { storage: memoryStorage(), limits: { fileSize: MAX_UPLOAD_BYTES } })
  )
  async putPhoto(
    @Param('id') id: string,
    @UploadedFile() photo: Express.Multer.File | undefined
  ): Promise<{ url: string }> {
    if (!photo) throw new BadRequestException(new ShopPhotoMissingError().message);
    try {
      const bytes = photo.buffer;
      const uploaded = await this.deps.uploadPhoto.handle({
        productId: id,
        bytes,
        contentType: photo.mimetype,
      });
      return { url: uploaded.url };
    } catch (error) {
      toHttpError(error);
    }
  }
}
