// Кошик (T-274): перша перевірка стоку — при додаванні (SHOP-020). Друга
// буде при оформленні, бо між ними хтось інший може купити останню одиницю.
import { ShopCart } from '../domain/cart';
import type { ShopCartRepository, ShopProductRepository } from '../domain/ports';
import type { ShopProduct } from '../domain/product';
import { ShopProductNotFoundError, ShopStockUnavailableError } from './shop-errors';

export interface AddShopCartLineInput {
  clientId: string;
  variantId: string;
  locationId: string;
  quantity: number;
}

async function cartFor(carts: ShopCartRepository, clientId: string): Promise<ShopCart> {
  return (await carts.findByClient(clientId)) ?? ShopCart.empty(clientId);
}

async function requireVariant(
  products: ShopProductRepository,
  line: { variantId: string; locationId: string; quantity: number }
): Promise<ShopProduct> {
  const product = await products.findByVariantId(line.variantId);
  if (!product) throw new ShopProductNotFoundError(line.variantId);
  const available = product.stockAt(line.variantId, line.locationId);
  if (available < line.quantity)
    throw new ShopStockUnavailableError({ ...line, requested: line.quantity, available });
  return product;
}

function variantInfo(product: ShopProduct, variantId: string) {
  const variant = product.propsSnapshot.variants.find((entry) => entry.id === variantId);
  if (!variant) throw new ShopProductNotFoundError(variantId);
  return { name: `${product.name} · ${variant.name}`, sku: variant.sku, unitPrice: variant.price };
}

export class AddShopCartLineHandler {
  constructor(
    private readonly products: ShopProductRepository,
    private readonly carts: ShopCartRepository
  ) {}

  async handle(input: AddShopCartLineInput): Promise<ShopCart['propsSnapshot']> {
    const cart = await cartFor(this.carts, input.clientId);
    const product = await requireVariant(this.products, {
      variantId: input.variantId,
      locationId: input.locationId,
      quantity: cart.quantityOf(input.variantId, input.locationId) + input.quantity,
    });
    cart.add({ ...input, ...variantInfo(product, input.variantId) });
    await this.carts.save(cart);
    return cart.propsSnapshot;
  }
}

export interface ChangeShopCartLineInput {
  clientId: string;
  variantId: string;
  locationId: string;
  quantity: number;
}

export class ChangeShopCartLineHandler {
  constructor(
    private readonly products: ShopProductRepository,
    private readonly carts: ShopCartRepository
  ) {}

  async handle(input: ChangeShopCartLineInput): Promise<ShopCart['propsSnapshot']> {
    const cart = await cartFor(this.carts, input.clientId);
    if (input.quantity > 0)
      await requireVariant(this.products, input);
    cart.changeQuantity(input.variantId, input.locationId, input.quantity);
    await this.carts.save(cart);
    return cart.propsSnapshot;
  }
}

export class GetShopCartHandler {
  constructor(private readonly carts: ShopCartRepository) {}

  async handle(clientId: string): Promise<ShopCart['propsSnapshot']> {
    return (await cartFor(this.carts, clientId)).propsSnapshot;
  }
}
