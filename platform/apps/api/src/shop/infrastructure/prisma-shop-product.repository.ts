// Prisma-адаптер сховища товарів магазину (T-270). Таблиці Product /
// ProductVariant / StockItem власні для `shop` — `catalog` їх не читає
// (SHOP-002). Товар, варіанти й сток пишуться однією транзакцією.
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../shared/prisma/prisma.service';
import type { ShopProduct } from '../domain/product';
import type { ShopProductRepository } from '../domain/ports';
import { SHOP_PRODUCT_INCLUDE, toShopProduct } from './shop-product-row';
import { writeShopProduct } from './shop-product-write';

@Injectable()
export class PrismaShopProductRepository implements ShopProductRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(product: ShopProduct): Promise<void> {
    await this.prisma.$transaction((tx) => writeShopProduct(tx, product.propsSnapshot));
  }

  async findById(id: string): Promise<ShopProduct | null> {
    const row = await this.prisma.product.findUnique({
      where: { id },
      include: SHOP_PRODUCT_INCLUDE,
    });
    return row ? toShopProduct(row) : null;
  }

  async findAll(): Promise<ShopProduct[]> {
    const rows = await this.prisma.product.findMany({
      include: SHOP_PRODUCT_INCLUDE,
      orderBy: { createdAt: 'asc' },
    });
    return rows.map(toShopProduct);
  }

  /** Кошик і резерв знають лише варіант — товар шукаємо через нього (T-271/T-274). */
  async findByVariantId(variantId: string): Promise<ShopProduct | null> {
    const row = await this.prisma.product.findFirst({
      where: { variants: { some: { id: variantId } } },
      include: SHOP_PRODUCT_INCLUDE,
    });
    return row ? toShopProduct(row) : null;
  }

  /** POS сканує код і не знає товару: шукаємо варіант за унікальним штрих-кодом (T-3402). */
  async findByBarcode(barcode: string): Promise<ShopProduct | null> {
    const row = await this.prisma.product.findFirst({
      where: { variants: { some: { barcode: barcode.trim() } } },
      include: SHOP_PRODUCT_INCLUDE,
    });
    return row ? toShopProduct(row) : null;
  }

  /** Вітрина: активний товар з активним варіантом — фільтр у запиті, не в пам'яті. */
  async findVisible(): Promise<ShopProduct[]> {
    const rows = await this.prisma.product.findMany({
      where: { active: true, variants: { some: { active: true } } },
      include: SHOP_PRODUCT_INCLUDE,
      orderBy: { createdAt: 'asc' },
    });
    return rows.map(toShopProduct);
  }
}
