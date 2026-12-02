import { cleanText, factsFrom, uniqueTexts } from '../record-facts';

describe('record-facts — картка каже лише те, що знає запис', () => {
  it('drops a missing, empty or whitespace-only fact', () => {
    expect(factsFrom('Барбер', '   ', null, undefined)).toEqual(['Барбер']);
    expect(factsFrom(null, undefined, '')).toEqual([]);
  });

  it('keeps a repeated fact once, trimmed', () => {
    expect(uniqueTexts(['Fade', ' Fade ', 'Борода'])).toEqual(['Fade', 'Борода']);
  });

  it('trims padding instead of treating it as a second fact', () => {
    expect(cleanText('  Барбер  ')).toBe('Барбер');
  });
});
