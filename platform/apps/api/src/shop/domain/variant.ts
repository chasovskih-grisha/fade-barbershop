// Варіант товару (об'єм/колір/запах) із власною ціною, штрих-кодом, собівартістю
// і стоком по локаціях (T-270, T-3402). Сток — частина варіанта: одна ціна —
// один залишок на локацію; штрих-код і собівартість — теж.
import { uuidv7 } from '@fade/domain-shared';
import { assertBarcode, type ShopBarcode } from './barcode';
import { assertCost, marginOf, type ShopMargin } from './margin';
import { assertShopPrice, assertStockQuantity, requiredText } from './product-rules';

export interface ShopStockLevel {
  locationId: string;
  quantity: number;
}

export interface ShopVariantProps {
  id: string;
  name: string;
  sku: string;
  /** Копійки — власна ціна, окрема від цін послуг `catalog`. */
  price: number;
  /** Штрих-код для POS (T-3402); один варіант — один код. */
  barcode: ShopBarcode | null;
  /** Собівартість, копійки; null — ще не закуплено/не пораховано. */
  cost: number | null;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
  stock: ShopStockLevel[];
}

export interface NewShopVariant {
  name: string;
  sku: string;
  price: number;
  barcode?: string | null;
  cost?: number | null;
}

export interface ShopVariantChanges {
  name?: string;
  price?: number;
  barcode?: string | null;
  cost?: number | null;
  active?: boolean;
}

const optBarcode = (value: string | null | undefined): ShopBarcode | null =>
  value === undefined || value === null ? null : assertBarcode(value);

const optCost = (value: number | null | undefined): number | null =>
  value === undefined || value === null ? null : assertCost(value);

export class ShopVariant {
  private constructor(private readonly props: ShopVariantProps) {}

  static restore(props: ShopVariantProps): ShopVariant {
    return new ShopVariant(props);
  }

  static create(input: NewShopVariant, id: string = uuidv7()): ShopVariant {
    const now = new Date();
    return new ShopVariant({
      id,
      name: requiredText(input.name, 'Variant name'),
      sku: requiredText(input.sku, 'SKU'),
      price: assertShopPrice(input.price),
      barcode: optBarcode(input.barcode),
      cost: optCost(input.cost),
      active: true,
      createdAt: now,
      updatedAt: now,
      stock: [],
    });
  }

  get id(): string {
    return this.props.id;
  }

  get sku(): string {
    return this.props.sku;
  }

  get active(): boolean {
    return this.props.active;
  }

  get propsSnapshot(): ShopVariantProps {
    return {
      ...this.props,
      barcode: this.props.barcode ? { ...this.props.barcode } : null,
      stock: this.props.stock.map((level) => ({ ...level })),
    };
  }

  /** Маржа варіанта (T-3402); null, поки собівартість невідома. */
  margin(): ShopMargin | null {
    return this.props.cost === null ? null : marginOf(this.props.cost, this.props.price);
  }

  update(changes: ShopVariantChanges): void {
    if (changes.name !== undefined) this.props.name = requiredText(changes.name, 'Variant name');
    if (changes.price !== undefined) this.props.price = assertShopPrice(changes.price);
    if (changes.barcode !== undefined) this.props.barcode = optBarcode(changes.barcode);
    if (changes.cost !== undefined) this.props.cost = optCost(changes.cost);
    if (changes.active !== undefined) this.props.active = changes.active;
    this.props.updatedAt = new Date();
  }

  setStock(locationId: string, quantity: number): void {
    const place = requiredText(locationId, 'Location');
    const value = assertStockQuantity(quantity);
    const level = this.props.stock.find((entry) => entry.locationId === place);
    if (level) level.quantity = value;
    else this.props.stock.push({ locationId: place, quantity: value });
    this.props.updatedAt = new Date();
  }

  stockAt(locationId: string): number {
    return this.props.stock.find((entry) => entry.locationId === locationId)?.quantity ?? 0;
  }

  /** Чи можна купити цей варіант у локації — активний і є залишок. */
  purchasableAt(locationId: string): boolean {
    return this.props.active && this.stockAt(locationId) > 0;
  }
}
