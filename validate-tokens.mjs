import { readFileSync } from 'node:fs';

const tokens = JSON.parse(readFileSync('platform/packages/design-tokens/tokens.json', 'utf8'));

let errors = [];

function walk(obj, path) {
  if (!obj || typeof obj !== 'object') return;

  const keys = Object.keys(obj);

  // Check: every object in the radius section must have string 'value',
  // not a bare number that generates --radius-value: undefinedpx
  if (path.includes('.radius.')) {
    for (const key of keys) {
      const val = obj[key].value;
      if (typeof val === 'number') {
        errors.push({
          path: `${path}.${key}`,
          message: 'Bare number value in radius token - generates --radius-value: undefinedpx. Use string like "8px" or color-mix().'
        });
      }
    }
  }
}

walk(tokens, '');

// Also check top-level radius object
const radius = tokens.radius;
if (radius) {
  for (const key of Object.keys(radius)) {
    const val = radius[key].value;
    if (typeof val === 'number') {
      errors.push({
        path: `.radius.${key}`,
        message: 'Bare number value in radius token - generates --radius-value: undefinedpx. Use string like "8px" or color-mix().'
      });
    }
  }
}

if (errors.length > 0) {
  console.error('Validation errors (radius anti-pattern):');
  errors.forEach(e => console.error(`  ${e.path}: ${e.message}`));
  process.exit(1);
} else {
  console.log('tokens.json validation passed - no radius anti-patterns detected');
}