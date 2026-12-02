// T-3402 · штрих-коди POS: EAN-13 з контрольною цифрою, Code128 для дрібниці,
// QR-етикетка з SKU.
import { assertBarcode, ean13CheckDigit, qrPayload } from './barcode';
import { InvalidShopProductError } from './product-rules';

const EAN = '4820123456784';

describe('shop barcode (T-3402)', () => {
  it('computes the EAN-13 check digit from the first twelve digits', () => {
    expect(ean13CheckDigit(EAN.slice(0, 12))).toBe(Number(EAN[12]));
    expect(ean13CheckDigit('482012345678')).toBe(4);
  });

  it('reads a valid EAN-13 and a printed Code128 label', () => {
    expect(assertBarcode(` ${EAN} `)).toEqual({ value: EAN, kind: 'ean13' });
    expect(assertBarcode('POM-100-ML')).toEqual({ value: 'POM-100-ML', kind: 'code128' });
  });

  it('rejects a thirteen-digit code with a broken check digit', () => {
    expect(() => assertBarcode('4820123456787')).toThrow(InvalidShopProductError);
  });

  it('rejects codes the scanners cannot read', () => {
    expect(() => assertBarcode('')).toThrow(InvalidShopProductError);
    expect(() => assertBarcode('AB')).toThrow(InvalidShopProductError);
    expect(() => assertBarcode(`POM-${'1'.repeat(50)}`)).toThrow(InvalidShopProductError);
    expect(() => assertBarcode('POM\u0007')).toThrow(InvalidShopProductError);
  });

  it('builds a QR payload from the SKU, not from the barcode', () => {
    expect(qrPayload(' POM-100 ')).toBe('fade:shop:pom-100');
    expect(() => qrPayload('  ')).toThrow(InvalidShopProductError);
  });
});
