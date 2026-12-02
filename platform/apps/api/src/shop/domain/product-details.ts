// Правка картки товару (T-270/T-3402): порожні текстові поля чистяться в null, а
// вид і сезон проходять той самий контроль, що й при створенні. Винесено з
// агрегата, щоб `product.ts` лишався в межах одного екрана.
import { assertProductKind, assertProductSeason } from './catalog-kinds';
import type { ShopProductDetails, ShopProductProps } from './product-types';
import { requiredText } from './product-rules';

export function applyProductDetails(
  props: Omit<ShopProductProps, 'variants'>,
  changes: ShopProductDetails
): void {
  if (changes.name !== undefined) props.name = requiredText(changes.name, 'Name');
  if (changes.description !== undefined) props.description = changes.description?.trim() || null;
  if (changes.brand !== undefined) props.brand = changes.brand?.trim() || null;
  if (changes.category !== undefined) props.category = changes.category?.trim() || null;
  if (changes.kind !== undefined) props.kind = assertProductKind(changes.kind);
  if (changes.season !== undefined) props.season = assertProductSeason(changes.season);
}
