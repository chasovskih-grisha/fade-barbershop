// Content-bound QA evidence, recorded in the row itself.
//
// `## QA` is text: `- \`pnpm …\` exit 0` can be typed by hand, names no commit,
// and survives any later edit to the product. So the section also carries a
// sha256 per planned product file, written by the gate at the moment the checks
// ran, and `done` refuses when one of those files has moved since.
//
// It used to be a JSON sidecar under `backlog/.gate/evidence/`. That was one
// more artifact to keep in sync with the row, it made every qa commit touch a
// directory the range verifier had to learn about, and it could disagree with
// the QA text it was meant to back. Same information, one file.

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

export const fileHash = (content) => createHash('sha256').update(content).digest('hex');

/** sha256 of every file that exists right now; a missing file or a directory is not recorded. */
export const hashFiles = (root, files) => {
  const hashes = {};
  for (const file of files) {
    const path = join(root, file);
    if (existsSync(path) && statSync(path).isFile()) hashes[file] = fileHash(readFileSync(path));
  }
  return hashes;
};

const HASH_LINE = /^- evidence: `([^`]+)` `sha256:([0-9a-f]{64})`$/;

/** `- evidence: \`path\` \`sha256:…\`` lines, sorted so the diff stays readable. */
export const evidenceLines = (hashes = {}) =>
  Object.entries(hashes)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([file, hash]) => `- evidence: \`${file}\` \`sha256:${hash}\``)
    .join('\n');

/** Hashes recorded in a task's QA section. */
export const recordedHashes = (text = '') => {
  const hashes = {};
  for (const line of String(text).split('\n')) {
    const match = line.trim().match(HASH_LINE);
    if (match) hashes[match[1]] = match[2];
  }
  return hashes;
};

/** Recorded files whose content changed, and those that disappeared. */
export const hashDrift = (recorded = {}, current = {}) => {
  const changed = [];
  const missing = [];
  for (const [file, hash] of Object.entries(recorded)) {
    if (!(file in current)) missing.push(file);
    else if (current[file] !== hash) changed.push(file);
  }
  return { changed: changed.sort(), missing: missing.sort() };
};
