// Товар магазину (T-270): опис, фото з медіа-бакета і варіанти зі стоком.
// Це не `catalog` (SHOP-002): ціни товару не змішуються з цінами послуг, а
// вимкнений товар зникає з вітрини негайно — як вимкнена послуга.
import { uuidv7 } from '@fade/domain-shared';
import { assertProductKind, assertProductSeason, isDigital, inSeason } from './catalog-kinds';
import { applyProductDetails } from './product-details';
import { assertShopPhotoUrl, InvalidShopProductError, requiredText } from './product-rules';
import type { ShopProductDetails, ShopProductProps } from './product-types';
import { ShopVariant, type NewShopVariant, type ShopVariantChanges } from './variant';

export { InvalidShopProductError } from './product-rules';
export type { ShopProductDetails, ShopProductProps } from './product-types';
export type { NewShopVariant, ShopVariantChanges, ShopStockLevel } from './variant';

export class ShopProduct {
  private variants: ShopVariant[];

  private constructor(private readonly props: Omit<ShopProductProps, 'variants'>) {
    if (props.photoUrl) assertShopPhotoUrl(props.photoUrl);
    this.variants = [];
  }

  static restore(props: ShopProductProps): ShopProduct {
    const { variants, ...rest } = props;
    const product = new ShopProduct(rest);
    product.variants = variants.map((variant) => ShopVariant.restore(variant));
    return product;
  }

  static create(input: ShopProductDetails & { id?: string; active?: boolean }): ShopProduct {
    const now = new Date();
    return new ShopProduct({
      id: input.id ?? uuidv7(),
      name: requiredText(input.name ?? '', 'Name'),
      description: input.description?.trim() || null,
      brand: input.brand?.trim() || null,
      category: input.category?.trim() || null,
      kind: assertProductKind(input.kind ?? 'physical'),
      season: assertProductSeason(input.season ?? 'all_year'),
      photoUrl: null,
      active: input.active ?? true,
      createdAt: now,
      updatedAt: now,
    });
  }

  get id(): string {
    return this.props.id;
  }

  get name(): string {
    return this.props.name;
  }

  get photoUrl(): string | null {
    return this.props.photoUrl;
  }

  get active(): boolean {
    return this.props.active;
  }

  get propsSnapshot(): ShopProductProps {
    return { ...this.props, variants: this.variants.map((variant) => variant.propsSnapshot) };
  }

  /** Вітрина показує лише активний товар, у якого є активний варіант (SHOP-002). */
  visibleInStore(month: number = new Date().getMonth() + 1): boolean {
    const live = this.variants.some((variant) => variant.active);
    return this.props.active && inSeason(this.props.season, month) && live;
  }

  /** Digital-товар не має стоку — його купують без залишку на локації (T-3402). */
  purchasableAt(locationId: string, month?: number): boolean {
    if (!this.visibleInStore(month)) return false;
    if (isDigital(this.props.kind)) return true;
    return this.variants.some((variant) => variant.purchasableAt(locationId));
  }

  updateDetails(changes: ShopProductDetails): void {
    applyProductDetails(this.props, changes);
    this.props.updatedAt = new Date();
  }

  attachPhoto(url: string): void {
    this.props.photoUrl = assertShopPhotoUrl(url);
    this.props.updatedAt = new Date();
  }

  setActive(active: boolean): void {
    this.props.active = active;
    this.props.updatedAt = new Date();
  }

  addVariant(input: NewShopVariant): string {
    const sku = requiredText(input.sku, 'SKU').toLowerCase();
    if (this.variants.some((variant) => variant.sku.toLowerCase() === sku))
      throw new InvalidShopProductError(`SKU ${input.sku} is taken by another variant`);
    const variant = ShopVariant.create({ ...input, sku });
    this.variants.push(variant);
    this.props.updatedAt = new Date();
    return variant.id;
  }

  updateVariant(variantId: string, changes: ShopVariantChanges): void {
    this.find(variantId).update(changes);
    this.props.updatedAt = new Date();
  }

  setStock(variantId: string, locationId: string, quantity: number): void {
    this.find(variantId).setStock(locationId, quantity);
    this.props.updatedAt = new Date();
  }

  stockAt(variantId: string, locationId: string): number {
    return this.find(variantId).stockAt(locationId);
  }

  private find(variantId: string): ShopVariant {
    const variant = this.variants.find((entry) => entry.id === variantId);
    if (!variant)
      throw new InvalidShopProductError(`Variant ${variantId} does not belong to the product`);
    return variant;
  }
}
