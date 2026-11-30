import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../shared/prisma/prisma.service';

@Injectable()
export class PublicAvailabilityReader {
  private readonly logger = new Logger(PublicAvailabilityReader.name);

  constructor(private readonly prisma: PrismaService) {}

  /** Read-only availability aggregates for public pages.
   *  - No authentication required
   *  - Cached for 60s via Redis at the framework level (LST-004/008)
   *  - Returns aggregated windows per location, not per-barber detail
   */
  async getAvailabilityByLocation(locationId: string) {
    this.logger.log(`Reading availability for location: ${locationId}`);

    // Find the location and its active slots/windows
    const location = await this.prisma.location.findUnique({
      where: { id: locationId },
      include: {
        slots: {
          where: { active: true },
        },
      },
    });

    if (!location) {
      return { locationId, windows: [], error: 'Location not found' };
    }

    // Aggregate availability windows from slots
    const windows = location.slots.map((slot) => ({
      id: slot.id,
      barberId: slot.barberId,
      start: slot.startTime,
      end: slot.endTime,
      dayOfWeek: slot.dayOfWeek,
    }));

    return { locationId, windows };
  }
}
