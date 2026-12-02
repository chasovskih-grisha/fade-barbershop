import { filterBarbers, type Barber } from '../barbers-filter';

const roster: Barber[] = [
  { id: 'b1', slug: 'oleksandr', name: 'Олександр' },
  { id: 'b2', slug: 'ivan', name: 'Іван' },
  { id: 'b3', slug: 'mykola', name: 'Микола', specialties: ['Борода'] },
];

const names = (query: string) => filterBarbers(roster, 'all', query).map((barber) => barber.name);

describe('filterBarbers — пошук майстра за ім’ям', () => {
  it('leaves the cards whose name contains the typed letters', () => {
    expect(names('лекс')).toEqual(['Олександр']);
  });

  it('ignores the case of the typed letters', () => {
    expect(names('ІВАН')).toEqual(['Іван']);
  });

  it('ignores spaces around the typed letters', () => {
    expect(names('  кола  ')).toEqual(['Микола']);
  });

  it('does not match a specialty that is not part of the name', () => {
    expect(names('бород')).toEqual([]);
  });

  it('restores the whole roster when the field is cleared', () => {
    expect(names('')).toHaveLength(roster.length);
  });
});

describe('filterBarbers — чип спеціалізації (T-4853a)', () => {
  it('keeps only the barbers with the chosen specialty', () => {
    expect(filterBarbers(roster, 'Борода', '').map((barber) => barber.name)).toEqual(['Микола']);
  });

  it('«Усі» restores the whole roster', () => {
    expect(filterBarbers(roster, 'all', '')).toHaveLength(roster.length);
  });

  it('a roster without specialties keeps everyone under «Усі»', () => {
    const plain: Barber[] = [{ id: 'p1', slug: 'petro', name: 'Петро' }];
    expect(filterBarbers(plain, 'all', '').map((barber) => barber.name)).toEqual(['Петро']);
  });

  it('a specialty nobody has leaves no cards', () => {
    expect(filterBarbers(roster, 'Класика', '')).toEqual([]);
  });
});
