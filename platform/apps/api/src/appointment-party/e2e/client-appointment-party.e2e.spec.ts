import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { hashToken } from '../../identity/domain/otp-code';
import { PrismaServiceRepository } from '../../catalog/infrastructure/prisma-service.repository';
import { PrismaService } from '../../shared/prisma/prisma.service';
import { AppointmentPartyModule } from '../appointment-party.module';

const repo = {
  saved: null as unknown,
  save: async (party: unknown) => {
    repo.saved = party;
  },
  findById: async () => null,
  findByDate: async () => [],
};

const CLIENT_TOKEN = 'client-token';
const ADMIN_TOKEN = 'admin-token';

const payload = {
  date: '2026-10-01',
  locationId: 'location-1',
  serviceId: 'father-son',
  mode: 'sequential',
  barberIds: ['barber-1', 'barber-1'],
  slots: [{ start: '2026-10-01T09:00:00Z', end: '2026-10-01T10:30:00Z' }],
  partyLegs: [
    { id: 'leg-1', role: 'father', name: 'Father', age: 40, barberId: 'barber-1' },
    { id: 'leg-2', role: 'son', name: 'Son', age: 10, barberId: 'barber-1' },
  ],
};

/** Сесія за токеном: web-канал — клієнт, admin — не клієнт (ADR 0017). */
const sessionOf = (token: string) =>
  token === CLIENT_TOKEN
    ? { userId: 'client-1', channel: 'web', revokedAt: null }
    : { userId: 'admin-1', channel: 'admin', revokedAt: null };

describe('ClientAppointmentPartyController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const prisma = {
      $connect: () => undefined,
      $disconnect: () => undefined,
      session: {
        findUnique: async ({ where }: { where: { tokenHash: string } }) =>
          where.tokenHash === hashToken(CLIENT_TOKEN) || where.tokenHash === hashToken(ADMIN_TOKEN)
            ? sessionOf(where.tokenHash === hashToken(CLIENT_TOKEN) ? CLIENT_TOKEN : ADMIN_TOKEN)
            : null,
      },
      location: { findUnique: async () => ({ active: true }) },
      user: {
        findMany: async ({ where }: { where: { id: { in: string[] } } }) =>
          where.id.in.map((id) => ({ id })),
      },
      staffAssignment: {
        findMany: async ({ where }: { where: { barberId: { in: string[] } } }) =>
          where.barberId.in.map((barberId) => ({ barberId })),
      },
      availabilityWindow: { findMany: async () => [{ start: '08:00', end: '18:00' }] },
      barberServiceAssignment: { findMany: async () => [] },
      openingHour: { findUnique: async () => ({ open: '08:00', close: '18:00', closed: false }) },
    };
    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [AppointmentPartyModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prisma)
      .overrideProvider('AppointmentPartyRepository')
      .useValue(repo)
      .overrideProvider(PrismaServiceRepository)
      .useValue({
        findById: async () => ({ active: true }),
        find: async () => ({ id: 'price-123', active: true, amount: 900 }),
      })
      .compile();
    app = moduleRef.createNestApplication();
    app.use(cookieParser());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('a client web session creates a party', async () => {
    const response = await request(app.getHttpServer())
      .post('/booking/appointment-parties')
      .set('Cookie', `fadoidx=${CLIENT_TOKEN}`)
      .send(payload);
    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('id');
    expect(repo.saved).not.toBeNull();
  });

  it('an admin session is not accepted as the client', async () => {
    const response = await request(app.getHttpServer())
      .post('/booking/appointment-parties')
      .set('Cookie', `fadoidx=${ADMIN_TOKEN}`)
      .send(payload);
    expect(response.status).toBe(401);
  });
});
