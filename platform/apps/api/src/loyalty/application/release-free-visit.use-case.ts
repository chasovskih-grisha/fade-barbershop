import type { LoyaltyCommandContext } from '../domain/ports';
import { FreeVisitReleased } from '../domain/loyalty-events';

export interface ReleaseFreeVisitInput {
  clientId: string;
  appointmentId: string;
  occurredAt: Date;
}

export class ReleaseFreeVisitHandler {
  constructor(private readonly ctx: LoyaltyCommandContext) {}

  async handle(input: ReleaseFreeVisitInput): Promise<{ released: boolean }> {
    const state = await this.ctx.states.findByClientId(input.clientId);
    if (!state) {
      return { released: false };
    }

    const released = state.releaseFreeVisit(input.appointmentId, input.occurredAt);
    if (!released) {
      return { released: false };
    }

    await this.ctx.states.save(state);
    await this.ctx.outbox.append([
      new FreeVisitReleased({
        clientId: state.clientId,
        appointmentId: input.appointmentId,
        occurredAt: input.occurredAt,
      }),
    ]);

    return { released: true };
  }
}
