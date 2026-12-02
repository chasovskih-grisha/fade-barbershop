import { Barber, BarberCreated, BarberUpdated, BarberActivated, BarberDeactivated } from './barbers.domain';

describe('Barber Aggregate', () => {
  describe('creation', () => {
    it('should create a new barber with factory', () => {
      const barber = Barber.create({
        fullName: 'John Barber',
        specialty: 'Classic cuts',
      });

      expect(barber.id).toBeDefined();
      expect(barber.fullName).toBe('John Barber');
      expect(barber.specialty).toBe('Classic cuts');
      expect(barber.locationId).toBeNull();
      expect(barber.isActive).toBe(true);
    });

    it('should create a barber without specialty', () => {
      const barber = Barber.create({
        fullName: 'Jane Barber',
      });

      expect(barber.id).toBeDefined();
      expect(barber.fullName).toBe('Jane Barber');
      expect(barber.specialty).toBeNull();
      expect(barber.isActive).toBe(true);
    });
  });

  describe('lifecycle', () => {
    let barber: Barber;

    beforeEach(() => {
      barber = Barber.create({ fullName: 'Test Barber' });
      // BarberCreated already pushed during construction; consume it first
      barber.pullEvents();
    });

    it('should update barber data', () => {
      barber.update({ fullName: 'Updated Barber' });

      const events = barber.pullEvents();
      // Only BarberUpdated is new (BarberCreated was consumed in beforeEach)
      expect(events.length).toBe(1);
      expect(events[0]).toBeInstanceOf(BarberUpdated);
      expect((events[0] as BarberUpdated).payload.changes.fullName).toBe('Updated Barber');
    });

    it('should activate a deactivated barber', () => {
      barber.deactivate();
      expect(barber.isActive).toBe(false);

      barber.activate();
      expect(barber.isActive).toBe(true);
      const events = barber.pullEvents();
      // BarberDeactivated + BarberActivated = 2 new events
      expect(events.length).toBe(2);
      expect(events).toContainEqual(expect.any(BarberDeactivated));
      expect(events).toContainEqual(expect.any(BarberActivated));
    });

    it('should deactivate an active barber', () => {
      // Barber is active by default after creation and consume of BarberCreated
      barber.activate(); // pushes BarberActivated (barber already active, but still pushes)
      barber.deactivate();
      expect(barber.isActive).toBe(false);
      const events = barber.pullEvents();
      // BarberActivated + BarberDeactivated = 2 new events
      expect(events.length).toBe(2);
      expect(events).toContainEqual(expect.any(BarberActivated));
      expect(events).toContainEqual(expect.any(BarberDeactivated));
    });

    it('should pull events and clear internal state', () => {
      barber.update({ fullName: 'New Name' });
      barber.deactivate();

      const events1 = barber.pullEvents();
      // BarberUpdated + BarberDeactivated = 2 new events
      expect(events1.length).toBe(2);

      const events2 = barber.pullEvents();
      expect(events2.length).toBe(0); // State cleared

      const events3 = barber.pullEvents();
      expect(events3.length).toBe(0); // Still empty
    });
  });

  describe('events payload', () => {
    it('should create BarberCreated with correct payload', () => {
      const barber = Barber.create({ fullName: 'Test Barber' });
      const events = barber.pullEvents();
      const created = events[0] as BarberCreated;

      expect(created.type).toBe('barbers.created');
      expect(created.payload.barberId).toBeDefined();
      expect(created.payload.fullName).toBe('Test Barber');
      expect(created.payload.specialty).toBe('');
    });
  });
});