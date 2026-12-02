// Читання блоку «Остання активність» (T-4425) з read-моделей, не з подій на
// кожен перегляд: Visit (T-061), Booking і чат уже спроєктовані. Порт окремий,
// бо джерела живуть у різних контекстах — картка залежить від знімка, не від них.
import type { ClientProfileRepository } from '../domain/client-profile.repository';
import {
  buildClientActivity,
  type ActivityFact,
  type ClientActivity,
} from '../domain/client-activity';
import { ClientProfileNotFoundError } from './crm-errors';

export const CLIENT_ACTIVITY_READER = Symbol('CLIENT_ACTIVITY_READER');

/** Ключі клієнта, за якими писались факти: id профілю і userId (як у списку T-4606b). */
export interface ClientActivityReader {
  load(clientIds: string[]): Promise<ActivityFact[]>;
}

export interface GetClientActivityInput {
  clientId: string;
}

export class GetClientActivityHandler {
  constructor(
    private readonly profiles: ClientProfileRepository,
    private readonly reader: ClientActivityReader
  ) {}

  async handle(input: GetClientActivityInput): Promise<ClientActivity> {
    const profile = await this.profiles.findById(input.clientId as never);
    if (!profile) throw new ClientProfileNotFoundError(input.clientId);
    const facts = await this.reader.load([profile.id, profile.userId]);
    return buildClientActivity(facts);
  }
}
