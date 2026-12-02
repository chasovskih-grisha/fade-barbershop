// Штрих-код варіанта (T-3402): POS сканує EAN-13 або Code128, а QR-етикетка
// містить той самий товар у вигляді `fade:shop:<sku>`. Контрольна цифра
// EAN-13 перевіряється тут, інакше сканер приймає чужий код за свій.
import { InvalidShopProductError } from './product-rules';

export type BarcodeKind = 'ean13' | 'code128';

export interface ShopBarcode {
  readonly value: string;
  readonly kind: BarcodeKind;
}

const EAN13 = /^\d{13}$/;
const CODE128 = /^[\x20-\x7E]{3,48}$/;

/** Контрольна цифра EAN-13: непарні позиції ×1, парні ×3, доповнення до 10. */
export function ean13CheckDigit(first12: string): number {
  let sum = 0;
  for (let digit = 0; digit < first12.length; digit += 1) {
    sum += Number(first12[digit]) * (digit % 2 === 0 ? 1 : 3);
  }
  return (10 - (sum % 10)) % 10;
}

export function assertBarcode(raw: string): ShopBarcode {
  const value = typeof raw === 'string' ? raw.trim() : '';
  if (EAN13.test(value)) {
    if (ean13CheckDigit(value.slice(0, 12)) !== Number(value[12])) {
      throw new InvalidShopProductError(`Barcode ${value} has a wrong EAN-13 check digit`);
    }
    return { value, kind: 'ean13' };
  }
  if (CODE128.test(value)) return { value, kind: 'code128' };
  throw new InvalidShopProductError('Barcode must be EAN-13 or printable Code128 of 3..48 chars');
}

/** QR-етикетка товару: сканування веде на той самий варіант, що і штрих-код. */
export function qrPayload(sku: string): string {
  const code = typeof sku === 'string' ? sku.trim().toLowerCase() : '';
  if (code.length === 0) throw new InvalidShopProductError('SKU is required for a QR label');
  return `fade:shop:${code}`;
}
