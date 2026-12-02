// Search on a phone has to survive what people actually type: Latin letters for
// Ukrainian names, apostrophes in "Олександр'ів", and ї/ґ variants. Both the
// haystack and the needle go through the same fold, so "oleksandr" matches
// "Олександр" without translating the stored name.
const LATIN: Array<[string, string]> = [
  ['shch', 'щ'], ['zh', 'ж'], ['kh', 'х'], ['ts', 'ц'], ['ch', 'ч'], ['sh', 'ш'],
  ['yu', 'ю'], ['ya', 'я'], ['ye', 'є'], ['yi', 'ї'],
  ['a', 'а'], ['b', 'б'], ['v', 'в'], ['h', 'г'], ['g', 'ґ'], ['d', 'д'], ['e', 'е'],
  ['z', 'з'], ['y', 'и'], ['i', 'і'], ['k', 'к'], ['l', 'л'], ['m', 'м'], ['n', 'н'],
  ['o', 'о'], ['p', 'п'], ['r', 'р'], ['s', 'с'], ['t', 'т'], ['u', 'у'], ['f', 'ф'],
];

function fold(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’'`ʼ]/g, '')
    .replace(/ї/g, 'і')
    .replace(/й/g, 'и')
    .replace(/ґ/g, 'г')
    .replace(/[^a-zа-яієё0-9]+/g, '');
}

function transliterate(value: string): string {
  let result = '';
  for (let index = 0; index < value.length; ) {
    const pair = LATIN.find(([latin]) => value.startsWith(latin, index));
    if (pair) {
      result += pair[1];
      index += pair[0].length;
    } else {
      result += value[index];
      index += 1;
    }
  }
  return result;
}

/** Folded, transliterated form used for `includes` on both sides. */
export function normalizeSearchText(value: string): string {
  const folded = fold(value);
  return /[a-z]/.test(folded) ? transliterate(folded) : folded;
}

export function matchesSearch(haystack: string, needle: string): boolean {
  const normalizedNeedle = normalizeSearchText(needle);
  if (!normalizedNeedle) return true;
  return normalizeSearchText(haystack).includes(normalizedNeedle);
}
