// Ручний генератор мапи аліасів токенів (той самий рендер, що й у build.mjs).
// Запуск: node scripts/gen-token-alias-map.mjs
// Вихід: tokens/alias-map.json + tokens/alias-map.d.ts
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderAliasMap } from '../build/alias-map.mjs';

const pkgRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(pkgRoot, 'tokens');
const tokens = JSON.parse(readFileSync(join(pkgRoot, 'tokens.json'), 'utf8'));
const { json, dts } = renderAliasMap(tokens);

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'alias-map.json'), json);
writeFileSync(join(outDir, 'alias-map.d.ts'), dts);

console.log(
  `design-tokens: ${Object.keys(JSON.parse(json).aliases).length} аліасів → tokens/alias-map.json`
);
