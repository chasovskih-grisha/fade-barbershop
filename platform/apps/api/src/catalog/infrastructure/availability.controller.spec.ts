import { Test, TestingModule } from '@nestjs/testing';
import { PublicAvailabilityController } from './availability.controller';
import { PublicAvailabilityReader } from './availability.reader';

describe('PublicAvailabilityController', () => {
  let controller: PublicAvailabilityController;
  let reader: PublicAvailabilityReader;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PublicAvailabilityController],
      providers: [
        {
          provide: PublicAvailabilityReader,
          useValue: {
            getAvailabilityByLocation: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<PublicAvailabilityController>(PublicAvailabilityController);
    reader = module.get<PublicAvailabilityReader>(PublicAvailabilityReader);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should get availability by location', async () => {
    const mockLocationId = 'loc-1';
    const mockWindows = [
      { id: '1', barberId: 'barber-1', start: '09:00', end: '17:00', dayOfWeek: 1 },
    ];

    jest.spyOn(reader, 'getAvailabilityByLocation').mockResolvedValueOnce({
      locationId: mockLocationId,
      windows: mockWindows,
    });

    const result = await controller.getAvailability(mockLocationId);
    expect(result.locationId).toBe(mockLocationId);
    expect(result.windows).toHaveLength(1);
    expect(result.windows[0].start).toBe('09:00');
  });

  it('should get availability without locationId', async () => {
    const mockWindows = [
      { id: '1', barberId: 'barber-1', start: '09:00', end: '17:00', dayOfWeek: 1 },
    ];

    jest.spyOn(reader, 'getAvailabilityByLocation').mockResolvedValueOnce({
      locationId: undefined,
      windows: mockWindows,
    });

    const result = await controller.getAvailability(undefined);
    expect(result.windows).toHaveLength(1);
  });
});
