import { Controller, Get, Query } from '@nestjs/common';
import { PublicAvailabilityReader } from './availability.reader';

@Controller('public/availability')
export class PublicAvailabilityController {
  constructor(private readonly reader: PublicAvailabilityReader) {}

  @Get()
  async getAvailability(
    @Query('locationId') locationId?: string
  ) {
    if (locationId) {
      return this.reader.getAvailabilityByLocation(locationId);
    }
    // If no locationId, return aggregated availability for homepage CTA
    return this.reader.getAvailabilityByLocation(undefined);
  }
}
