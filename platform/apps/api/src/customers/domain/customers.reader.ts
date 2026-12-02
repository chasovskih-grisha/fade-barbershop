import { Customer } from './customers.domain';
import { CustomerRepository } from './customers-repository';

export class CustomerReader implements CustomerRepository {
  private customers: Map<string, Customer> = new Map();

  async save(customer: Customer): Promise<void> {
    this.customers.set(customer.id, customer);
  }

  async findById(id: string): Promise<Customer | null> {
    return this.customers.get(id) ?? null;
  }

  async findByEmail(email: string): Promise<Customer | null> {
    return Array.from(this.customers.values())
      .find(c => c.email === email) ?? null;
  }

  async findByLoyaltyId(loyaltyId: string): Promise<Customer | null> {
    return Array.from(this.customers.values())
      .find(c => c.loyaltyId === loyaltyId) ?? null;
  }
}
