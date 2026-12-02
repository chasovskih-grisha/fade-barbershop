export interface LoyaltyRepository {
  save(program: import('./loyalty-domain').LoyaltyProgram): Promise<void>;
  findByProgramId(programId: string): Promise<import('./loyalty-domain').LoyaltyProgram | null>;
  findByClientId(clientId: string): Promise<import('./loyalty-domain').LoyaltyProgram[]>;
}
