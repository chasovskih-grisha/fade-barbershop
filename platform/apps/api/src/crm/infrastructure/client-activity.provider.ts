// Пров'язка блоку «Остання активність» (T-4425) — окремий файл, щоб crm.module
// лишався під гейтом max-lines (ADR 0019).
import { PrismaClientProfileRepository } from './prisma-client-profile.repository';
import { PrismaClientActivityReader } from './prisma-client-activity.reader';
import {
  CLIENT_ACTIVITY_READER,
  GetClientActivityHandler,
} from '../application/client-activity.query';
import { CLIENT_ACTIVITY_HANDLER } from './admin-clients.controller';

// Клас реєструємо сам собою: фабрика хендлера інжектить його як токен, а
// символ лишається лише псевдонімом порту (useClass тут давав би два різні
// інстанси й Nest не знаходив би клас у графі CrmModule).
export const CLIENT_ACTIVITY_PROVIDERS = [
  PrismaClientActivityReader,
  { provide: CLIENT_ACTIVITY_READER, useExisting: PrismaClientActivityReader },
  {
    provide: CLIENT_ACTIVITY_HANDLER,
    useFactory: (profiles: PrismaClientProfileRepository, reader: PrismaClientActivityReader) =>
      new GetClientActivityHandler(profiles, reader),
    inject: [PrismaClientProfileRepository, PrismaClientActivityReader],
  },
];
