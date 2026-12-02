// Єдина мапа доменних помилок магазину в HTTP: 404 для чужого/відсутнього,
// 409 для браку стоку, 400 для порушених правил агрегатів.
import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { InvalidShopProductError } from '../domain/product';
import {
  ShopCartEmptyError,
  ShopOrderNotFoundError,
  ShopProductNotFoundError,
  ShopReservationNotFoundError,
  ShopStockUnavailableError,
} from '../application/shop-errors';

export function toShopHttpError(error: unknown): never {
  if (error instanceof ShopProductNotFoundError) throw new NotFoundException(error.message);
  if (error instanceof ShopReservationNotFoundError) throw new NotFoundException(error.message);
  if (error instanceof ShopOrderNotFoundError) throw new NotFoundException(error.message);
  if (error instanceof ShopStockUnavailableError) throw new ConflictException(error.message);
  if (error instanceof ShopCartEmptyError) throw new BadRequestException(error.message);
  if (error instanceof InvalidShopProductError) throw new BadRequestException(error.message);
  throw error;
}
