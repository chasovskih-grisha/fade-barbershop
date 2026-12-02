// Фейк сховища бандлів (ADR 0019): контракт той самий, що в Prisma-адаптера,
// тож юніт-тести наборів ідуть без Postgres.
import type { ShopBundle } from '../domain/bundle';
import type { ShopBundleRepository } from '../domain/ports';

export class InMemoryShopBundleRepository implements ShopBundleRepository {
  readonly rows = new Map<string, ShopBundle>();

  async save(bundle: ShopBundle): Promise<void> {
    this.rows.set(bundle.id, bundle);
  }

  async findById(id: string): Promise<ShopBundle | null> {
    return this.rows.get(id) ?? null;
  }

  async findAll(): Promise<ShopBundle[]> {
    return [...this.rows.values()];
  }
}
