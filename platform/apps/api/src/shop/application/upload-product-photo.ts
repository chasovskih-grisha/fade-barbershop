// Фото товару — у публічному медіа-бакеті через `PublicMediaStorage`
// (T-270 · SHOP-003): той самий CDN, що й логотипи локацій, без підписів у
// URL. Ключ унікальний на кожне завантаження, попередній об'єкт видаляється,
// бо CDN кешує immutable.
import { uuidv7 } from '@fade/domain-shared';
import type { PublicMediaStorage } from '../../shared/media/public-media-storage';
import type { ShopProductRepository } from '../domain/ports';
import { loadShopProduct } from './load-product';

export interface UploadShopProductPhotoInput {
  productId: string;
  bytes: Uint8Array;
  contentType: string;
}

export interface UploadedShopPhoto {
  url: string;
  objectKey: string;
}

const MAX_SIDE = 1200;

export class UploadShopProductPhotoHandler {
  constructor(
    private readonly products: ShopProductRepository,
    private readonly media: PublicMediaStorage
  ) {}

  async handle(input: UploadShopProductPhotoInput): Promise<UploadedShopPhoto> {
    const product = await loadShopProduct(this.products, input.productId);
    const previous = product.photoUrl;
    const object = await this.media.put({
      bytes: input.bytes,
      contentType: input.contentType,
      key: `shop/products/${product.id}/${uuidv7()}`,
      resize: { width: MAX_SIDE, height: MAX_SIDE, fit: 'cover' },
    });
    product.attachPhoto(object.url);
    await this.products.save(product);
    if (previous) await this.media.remove([this.objectKey(previous)]);
    return { url: object.url, objectKey: object.objectKey };
  }

  /** Ключ із публічного URL: порт віддає `${base}/${bucket}/${key}`. */
  private objectKey(url: string): string {
    const prefix = this.media.publicUrl('');
    return url.startsWith(prefix) ? url.slice(prefix.length) : url;
  }
}
