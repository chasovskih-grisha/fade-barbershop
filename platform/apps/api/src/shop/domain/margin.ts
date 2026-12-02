// Собівартість і маржа варіанта (T-3402 · shop.md §Catalog). Обидві суми —
// копійки, як і ціна: відсоток маржі рахуємо від ціни, а не від собівартості,
// бо саме він показує частку прибутку в чеку.
import { InvalidShopProductError, assertShopPrice } from './product-rules';

export interface ShopMargin {
  cost: number;
  price: number;
  profit: number;
  /** Відсоток від ціни з одним знаком після коми; 0 — для безкоштовного товару. */
  percent: number;
}

export function assertCost(cost: number): number {
  if (!Number.isInteger(cost) || cost < 0)
    throw new InvalidShopProductError('Cost must be integer kopecks >= 0');
  return cost;
}

export function marginOf(cost: number, price: number): ShopMargin {
  const safeCost = assertCost(cost);
  const safePrice = assertShopPrice(price);
  const profit = safePrice - safeCost;
  const percent = safePrice === 0 ? 0 : Math.round((profit / safePrice) * 1000) / 10;
  return { cost: safeCost, price: safePrice, profit, percent };
}
