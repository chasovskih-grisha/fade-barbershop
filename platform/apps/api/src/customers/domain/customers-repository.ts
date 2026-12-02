export interface CustomerRepository {
  save(customer: import('./customers.domain').Customer): Promise<void>;
  findById(id: string): Promise<import('./customers.domain').Customer | null>;
  findByEmail(email: string): Promise<import('./customers.domain').Customer | null>;
  findByLoyaltyId(loyaltyId: string): Promise<import('./customers.domain').Customer | null>;
}
