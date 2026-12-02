// Baseline-error ledger for plan checks.
//
// Some plan `Checks:` are repo-wide commands (`pnpm docs:validate`, a package
// typecheck). On a repo that is already red, a row is un-closable by
// construction, and a genuinely new error hides inside the noise. So we store
// the failing lines a command is *known* to produce and compare against them:
// a check passes when it adds nothing new, and says exactly what it added.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BASELINE_FILE = join('backlog', '.gate', 'baseline.json');

export const baselineFile = (root) => join(root, BASELINE_FILE);

/** Output lines that carry a failure, without the noise of blank lines. */
export const failureLines = (output) =>
  String(output ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

/**
 * Lines the run produced that the baseline does not know about, and baseline
 * lines that disappeared (fixes). Sorted for a stable report.
 */
export const baselineDelta = (known = [], current = []) => {
  const before = new Set(known);
  const after = new Set(current);
  return {
    added: [...after].filter((line) => !before.has(line)).sort(),
    fixed: [...before].filter((line) => !after.has(line)).sort(),
  };
};

export const readBaseline = (root) => {
  const path = baselineFile(root);
  if (!existsSync(path)) return {};
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return {};
  }
};

export const writeBaseline = (root, map) => {
  const path = baselineFile(root);
  mkdirSync(join(root, 'backlog', '.gate'), { recursive: true });
  writeFileSync(path, `${JSON.stringify(map, null, 2)}\n`);
  return path;
};

/** Record what `command` fails with today. Returns how many lines were stored. */
export const recordBaseline = (root, command, output) => {
  const map = readBaseline(root);
  const lines = failureLines(output);
  map[command] = lines;
  writeBaseline(root, map);
  return lines.length;
};

/** Report for a run against its baseline; `clean` is true when nothing is new. */
export const checkAgainstBaseline = (root, command, output) => {
  const known = readBaseline(root)[command] ?? [];
  const delta = baselineDelta(known, failureLines(output));
  return { ...delta, clean: delta.added.length === 0, known: known.length };
};
