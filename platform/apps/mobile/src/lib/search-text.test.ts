import { matchesSearch, normalizeSearchText } from './search-text';

describe('mobile search text', () => {
  it('folds apostrophes and Ukrainian variants', () => {
    expect(matchesSearch("Олександр'ів", 'олександрів')).toBe(true);
    expect(normalizeSearchText('Київ')).toBe(normalizeSearchText('Київ'));
  });

  it('matches a Latin query against a Cyrillic name', () => {
    expect(matchesSearch('Олександр', 'oleksandr')).toBe(true);
    expect(matchesSearch('Максим', 'maksym')).toBe(true);
  });

  it('keeps an empty query open', () => {
    expect(matchesSearch('Тарас', '   ')).toBe(true);
  });
});
