// Бандл магазину (T-3402 · shop.md §Catalog): комплект товарів або набір для
// візиту з власною ціною. Ціна набору не вища за суму частин — інакше покупець
// платить більше, ніж поштучно, і бандл втрачає сенс.
import { uuidv7 } from '@fade/domain-shared';
import { InvalidShopProductError, assertShopPrice, requiredText } from './product-rules';

export const BUNDLE_KINDS = ['set', 'visit_set'] as const;
export type BundleKind = (typeof BUNDLE_KINDS)[number];

export interface ShopBundleItemProps {
  variantId: string;
  quantity: number;
  /** Ціна одиниці на момент складання набору, копійки. */
  unitPrice: number;
}

export interface ShopBundleProps {
  id: string;
  name: string;
  kind: BundleKind;
  /** Ціна набору, копійки; не вища за суму частин. */
  price: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
  items: ShopBundleItemProps[];
}

export interface NewShopBundle {
  name: string;
  kind?: string;
  price: number;
  items: ShopBundleItemProps[];
  id?: string;
}

export function assertBundleKind(value: string): BundleKind {
  const kind = BUNDLE_KINDS.find((entry) => entry === value.trim().toLowerCase());
  if (!kind) throw new InvalidShopProductError(`Unknown bundle kind ${value}`);
  return kind;
}

function assertItem(item: ShopBundleItemProps): ShopBundleItemProps {
  const variantId = requiredText(item.variantId, 'Variant');
  if (!Number.isInteger(item.quantity) || item.quantity < 1)
    throw new InvalidShopProductError('Bundle quantity must be integer >= 1');
  return { variantId, quantity: item.quantity, unitPrice: assertShopPrice(item.unitPrice) };
}

export class ShopBundle {
  private constructor(private readonly props: ShopBundleProps) {
    if (props.items.length === 0)
      throw new InvalidShopProductError('Bundle needs at least one item');
    if (new Set(props.items.map((item) => item.variantId)).size !== props.items.length)
      throw new InvalidShopProductError('Bundle items must be unique variants');
    if (props.price > this.itemsTotal())
      throw new InvalidShopProductError('Bundle price must not exceed the sum of its parts');
  }

  static restore(props: ShopBundleProps): ShopBundle {
    return new ShopBundle(props);
  }

  static create(input: NewShopBundle): ShopBundle {
    const now = new Date();
    return new ShopBundle({
      id: input.id ?? uuidv7(),
      name: requiredText(input.name, 'Name'),
      kind: assertBundleKind(input.kind ?? 'set'),
      price: assertShopPrice(input.price),
      active: true,
      createdAt: now,
      updatedAt: now,
      items: input.items.map(assertItem),
    });
  }

  get id(): string {
    return this.props.id;
  }

  get propsSnapshot(): ShopBundleProps {
    return { ...this.props, items: this.props.items.map((item) => ({ ...item })) };
  }

  /** Сума частин поштучно — база для знижки набору. */
  itemsTotal(): number {
    return this.props.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  }

  savings(): number {
    return this.itemsTotal() - this.props.price;
  }

  setActive(active: boolean): void {
    this.props.active = active;
    this.props.updatedAt = new Date();
  }
}
