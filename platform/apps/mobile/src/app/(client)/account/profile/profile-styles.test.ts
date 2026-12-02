// T-4728b: файли профілю малюються токенами (`@fade/design-tokens`), а не
// сирими кольорами — гейт читає джерела й не потребує рендера.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

describe('ProfileScreen — джерела без сирих кольорів (T-4728)', () => {
  it('файли профілю не містять hex-літералів', () => {
    for (const file of ['index.tsx', 'profile-styles.ts']) {
      const source = readFileSync(join(__dirname, file), 'utf8');
      expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    }
  });

  it('жоден контрол не використовує accent.blue як заливку', () => {
    const source = readFileSync(join(__dirname, 'profile-styles.ts'), 'utf8');
    expect(source).not.toMatch(/backgroundColor:\s*COLOR\.accent\.blue/);
  });
});
