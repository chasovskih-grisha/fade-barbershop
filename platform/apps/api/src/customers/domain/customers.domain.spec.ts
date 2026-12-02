import { Customer, CustomerCreated, CustomerUpdated, LoyaltyIdAssigned } from './customers.domain';

describe('Customer Aggregate', () => {
  describe('creation', () => {
    it('should create a new customer with factory', () => {
      const customer = Customer.create({
        fullName: 'John Doe',
        email: 'john@example.com',
        phone: '+1-555-0123',
      });

      expect(customer.id).toBeDefined();
      expect(customer.fullName).toBe('John Doe');
      expect(customer.email).toBe('john@example.com');
      expect(customer.phone).toBe('+1-555-0123');
      expect(customer.loyaltyId).toBeNull();
    });

    it('should create a customer without optional fields', () => {
      const customer = Customer.create({
        fullName: 'Jane Smith',
      });

      expect(customer.id).toBeDefined();
      expect(customer.fullName).toBe('Jane Smith');
      expect(customer.email).toBeNull();
      expect(customer.phone).toBeNull();
      expect(customer.loyaltyId).toBeNull();
    });
  });

  describe('lifecycle', () => {
    let customer: Customer;

    beforeEach(() => {
      customer = Customer.create({ fullName: 'Test User' });
    });

    it('should update customer data', () => {
      customer.update({ fullName: 'Updated Name' });

      expect(customer.fullName).toBe('Updated Name');
      const events = customer.pullEvents();
      expect(events.length).toBe(2); // CustomerCreated + LoyaltyIdAssigned
      expect(events[1]).toBeInstanceOf(CustomerUpdated);
      expect((events[1] as CustomerUpdated).payload.changes.fullName).toBe('Updated Name');
    });

    it('should assign loyalty ID', () => {
      customer.assignLoyaltyId('loyalty-123');

      expect(customer.loyaltyId).toBe('loyalty-123');
      const events = customer.pullEvents();
      expect(events.length).toBe(2); // CustomerCreated + LoyaltyIdAssigned
      expect(events[1]).toBeInstanceOf(LoyaltyIdAssigned);
      expect((events[1] as LoyaltyIdAssigned).payload.loyaltyId).toBe('loyalty-123');
    });

    it('should pull events and clear internal state', () => {
      customer.update({ fullName: 'New Name' });
      customer.assignLoyaltyId('loyalty-456');

      const events1 = customer.pullEvents();
      expect(events1.length).toBe(3); // CustomerCreated + Updated + LoyaltyIdAssigned

      const events2 = customer.pullEvents();
      expect(events2.length).toBe(0); // State cleared

      const events3 = customer.pullEvents();
      expect(events3.length).toBe(0); // Still empty
    });
  });

  describe('events payload', () => {
    it('should create CustomerCreated with correct payload', () => {
      const customer = Customer.create({ fullName: 'Test User' });
      const events = customer.pullEvents();
      const created = events[0] as CustomerCreated;

      expect(created.type).toBe('customers.created');
      expect(created.payload.customerId).toBeDefined();
      expect(created.payload.fullName).toBe('Test User');
      expect(created.payload.email).toBeNull();
      expect(created.payload.phone).toBeNull();
    });
  });
});
