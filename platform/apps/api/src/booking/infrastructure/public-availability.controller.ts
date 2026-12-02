import { BadRequestException, Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ZodError } from 'zod';
import { AvailableSlots } from './available-slots';
import type { AvailableSlotDto } from '../dto/available-slot.dto';
import type { SlotRequestDto } from '../dto/slot-request.dto';
import {
  publicAvailabilityQueryZodSchema,
  type PublicAvailabilityQuery,
} from '../dto/public-availability.zod';

/**
 * LST-001/004: read-only public availability projection. No session, no booking —
 * it reuses the slot grid the booking step already trusts. LST-005 degradation
 * (hide the block) and the 60-second cache are the caller's concern.
 */
@ApiTags('public')
@Controller('public/availability')
export class PublicAvailabilityController {
  constructor(private readonly slots: AvailableSlots) {}

  @Get()
  list(@Query() query: Record<string, unknown>): Promise<AvailableSlotDto[]> {
    return this.slots.handle(parsePublicAvailabilityQuery(query) as unknown as SlotRequestDto);
  }
}

export function parsePublicAvailabilityQuery(
  query: Record<string, unknown>
): PublicAvailabilityQuery {
  try {
    return publicAvailabilityQueryZodSchema.parse(query);
  } catch (error) {
    if (error instanceof ZodError) {
      throw new BadRequestException({
        message: 'Validation failed',
        errors: error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      });
    }
    throw error;
  }
}
