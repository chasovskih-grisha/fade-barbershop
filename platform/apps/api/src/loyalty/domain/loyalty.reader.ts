import { LoyaltyProgram } from './loyalty-domain';
import { LoyaltyRepository } from './loyalty-repository';

export class LoyaltyReader implements LoyaltyRepository {
  private programs: Map<string, LoyaltyProgram> = new Map();

  async save(program: LoyaltyProgram): Promise<void> {
    this.programs.set(program.programId, program);
  }

  async findByProgramId(programId: string): Promise<LoyaltyProgram | null> {
    return this.programs.get(programId) ?? null;
  }

  async findByClientId(clientId: string): Promise<LoyaltyProgram[]> {
    return Array.from(this.programs.values())
      .filter(p => {
        // We need to check balance events for this client
        // For now, return all programs - client filtering would need event store
        return true;
      });
  }
}
