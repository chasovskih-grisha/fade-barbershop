import { BadRequestException } from '@nestjs/common';
import { AvailableSlots } from './available-slots';
import {
  PublicAvailabilityController,
  parsePublicAvailabilityQuery,
} from './public-availability.controller';

const QUERY = {
  locationId: 'loc-1',
  date: '2026-10-05',
  serviceId: 'svc-1',
};

describe('parsePublicAvailabilityQuery', () => {
  it('accepts a location, a day and a service', () => {
    expect(parsePublicAvailabilityQuery(QUERY)).toEqual(QUERY);
  });

  it('keeps an optional barber', () => {
    expect(parsePublicAvailabilityQuery({ ...QUERY, barberId: 'b1' })).toEqual({
      ...QUERY,
      barberId: 'b1',
    });
  });

  it('rejects a malformed date', () => {
    expect(() => parsePublicAvailabilityQuery({ ...QUERY, date: '05.10.2026' })).toThrow(
      BadRequestException
    );
  });

  it('rejects a missing location', () => {
    expect(() =>
      parsePublicAvailabilityQuery({ date: QUERY.date, serviceId: QUERY.serviceId })
    ).toThrow(BadRequestException);
  });
});

describe('PublicAvailabilityController', () => {
  // A thin adapter: the slot grid itself is covered by AvailableSlots specs, so a
  // stub stands in only to prove the parsed query reaches it unchanged.
  it('passes the parsed query to the slot grid', async () => {
    const slots = { handle: jest.fn().mockResolvedValue([]) };
    const controller = new PublicAvailabilityController(slots as unknown as AvailableSlots);

    await controller.list({ ...QUERY });

    expect(slots.handle).toHaveBeenCalledWith(QUERY);
  });
});
