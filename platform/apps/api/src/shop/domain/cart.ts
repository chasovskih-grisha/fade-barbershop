// Кошик (T-274, SHOP-WEB-02): позиції — варіант на конкретній локації з
// кількістю; ціна фіксується при додаванні як ціна на той момент. Сток
// перевіряють хендлери (при додаванні й повторно при оформленні, SHOP-020).
import { assertShopPrice, assertStockQuantity, InvalidShopProductError } from './product-rules';

export interface ShopCartLineProps {
  variantId: string;
  locationId: string;
  quantity: number;
  /** Копійки: ціна варіанта на момент додавання в кошик. */
  unitPrice: number;
  name: string;
  sku: string;
}

export interface ShopCartProps {
  clientId: string;
  lines: ShopCartLineProps[];
}

export interface NewCartLine {
  variantId: string;
  locationId: string;
  quantity: number;
  unitPrice: number;
  name: string;
  sku: string;
}

export class ShopCart {
  private constructor(private readonly props: ShopCartProps) {}

  static restore(props: ShopCartProps): ShopCart {
    return new ShopCart({ clientId: props.clientId, lines: props.lines.map((line) => ({ ...line })) });
  }

  static empty(clientId: string): ShopCart {
    return new ShopCart({ clientId: requiredClient(clientId), lines: [] });
  }

  get clientId(): string {
    return this.props.clientId;
  }

  get propsSnapshot(): ShopCartProps {
    return { clientId: this.props.clientId, lines: this.props.lines.map((line) => ({ ...line })) };
  }

  get lines(): ShopCartLineProps[] {
    return this.props.lines.map((line) => ({ ...line }));
  }

  get subtotal(): number {
    return this.props.lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
  }

  isEmpty(): boolean {
    return this.props.lines.length === 0;
  }

  quantityOf(variantId: string, locationId: string): number {
    return (
      this.props.lines.find(
        (line) => line.variantId === variantId && line.locationId === locationId
      )?.quantity ?? 0
    );
  }

  /** Та сама пара «варіант + локація» не дублюється: кількості додаються. */
  add(line: NewCartLine): void {
    if (!Number.isInteger(line.quantity) || line.quantity < 1)
      throw new InvalidShopProductError('Cart quantity must be a whole number of at least 1');
    assertShopPrice(line.unitPrice);
    const existing = this.props.lines.find(
      (entry) => entry.variantId === line.variantId && entry.locationId === line.locationId
    );
    if (existing) {
      existing.quantity += line.quantity;
      existing.unitPrice = line.unitPrice;
      return;
    }
    this.props.lines.push({ ...line, name: line.name, sku: line.sku });
  }

  /** `0` прибирає позицію — це UI-жест «кількість 0», не окремий endpoint. */
  changeQuantity(variantId: string, locationId: string, quantity: number): void {
    const value = assertStockQuantity(quantity);
    const index = this.props.lines.findIndex(
      (line) => line.variantId === variantId && line.locationId === locationId
    );
    if (index === -1) throw new InvalidShopProductError(`Cart line ${variantId} not found`);
    if (value === 0) {
      this.props.lines.splice(index, 1);
      return;
    }
    const line = this.props.lines[index];
    if (line) line.quantity = value;
  }

  remove(variantId: string, locationId: string): void {
    const before = this.props.lines.length;
    this.props.lines = this.props.lines.filter(
      (line) => !(line.variantId === variantId && line.locationId === locationId)
    );
    if (this.props.lines.length === before)
      throw new InvalidShopProductError(`Cart line ${variantId} not found`);
  }
}

function requiredClient(clientId: string): string {
  const text = typeof clientId === 'string' ? clientId.trim() : '';
  if (!text) throw new InvalidShopProductError('Cart needs a client');
  return text;
}
