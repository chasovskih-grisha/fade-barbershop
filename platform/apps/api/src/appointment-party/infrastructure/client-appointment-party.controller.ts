// Клієнтський вхід до партії «батько + син» (T-4741b): той самий use case
// створення, що й адмінський маршрут, але клієнт береться з web-сесії.
// Адмінська сесія — інший канал, тому клієнтом не визнається (ADR 0017).
import { Body, Controller, HttpCode, HttpException, HttpStatus, Post, Req } from '@nestjs/common';
// `Request` — лише тип у підписі з декоратором: з isolatedModules і
// emitDecoratorMetadata його треба ввозити як тип (TS1272).
import type { Request } from 'express';
import { PrismaService } from '../../shared/prisma/prisma.service';
import { PrismaServiceRepository } from '../../catalog/infrastructure/prisma-service.repository';
import { webClientId } from '../../scheduling/infrastructure/client-web-session';
import { CreateAppointmentParty } from '../application/create-appointment-party.use-case';
import { AppointmentPartyCreated } from '../domain/appointment-party.events';
import type { CreateAppointmentPartyDto } from './appointment-party.dto';
import { assertPartyReady, toPartyHttpError } from './appointment-party-guards';

@Controller('booking/appointment-parties')
export class ClientAppointmentPartyController {
  constructor(
    private readonly useCase: CreateAppointmentParty,
    private readonly services: PrismaServiceRepository,
    private readonly prisma: PrismaService
  ) {}

  /** Клієнт створює власну партію; без клієнтської web-сесії — 401. */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreateAppointmentPartyDto,
    @Req() req: Request
  ): Promise<{ id: string }> {
    await webClientId(req, this.prisma, true);
    await assertPartyReady(this.prisma, dto);
    const service = await this.services.findById(dto.serviceId);
    const price = await this.services.find(dto.serviceId, dto.locationId);
    if (!service?.active || !price?.active || !price.id)
      throw new HttpException('Service is not available at this location', HttpStatus.NOT_FOUND);
    try {
      const result: AppointmentPartyCreated = await this.useCase.execute({
        locationId: dto.locationId,
        serviceId: dto.serviceId,
        date: new Date(dto.date),
        mode: dto.mode,
        barberIds: dto.barberIds,
        slots: dto.slots.map((s) => ({ start: new Date(s.start), end: new Date(s.end) })),
        partyLegs: dto.partyLegs,
        agreedPriceId: price.id,
        agreedPrice: price.amount,
      });
      return { id: result.appointmentParty.id };
    } catch (error) {
      throw toPartyHttpError(error);
    }
  }
}
