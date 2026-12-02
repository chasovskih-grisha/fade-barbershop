#!/usr/bin/env node
// T-4601: mechanical PII guard. Analytics payloads may carry only contract keys,
// and dataLayer may be written only through the analytics-core trackEvent bridge.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

export const BANNED_KEYS = ['phone', 'email', 'code', 'token', 'comment', 'name'];
const CALL = /\b(?:trackEvent|pushEvent)\s*\(/g;
const DIRECT_PUSH = /(?<![\w$])dataLayer\s*\.\s*push\s*\(/g;

function callPayloads(source) {
  const payloads = [];
  CALL.lastIndex = 0;
  let match;
  while ((match = CALL.exec(source))) {
    let depth = 1;
    let i = match.index + match[0].length;
    while (i < source.length && depth > 0) {
      if (source[i] === '(') depth += 1;
      else if (source[i] === ')') depth -= 1;
      i += 1;
    }
    payloads.push(source.slice(match.index, i));
  }
  return payloads;
}

export function bannedKeyHits(source) {
  const key = new RegExp(`(?<![_\\w$])(${BANNED_KEYS.join('|')})\\s*:`, 'g');
  const hits = [];
  for (const payload of callPayloads(source)) {
    let hit;
    while ((hit = key.exec(payload))) hits.push(hit[1]);
  }
  return hits;
}

export function directPushCount(source) {
  return (source.match(DIRECT_PUSH) || []).length;
}

export function scanSource(source, { allowDirectPush = false } = {}) {
  const problems = bannedKeyHits(source).map(
    (key) => `banned PII key "${key}" in analytics payload`
  );
  if (!allowDirectPush && directPushCount(source) > 0) {
    problems.push('direct dataLayer.push outside analytics-core');
  }
  return problems;
}

function analyticsFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) {
      if (entry !== '__tests__') out.push(...analyticsFiles(path));
    } else if (/\.ts$/.test(entry) && !/\.(spec|test)\.ts$/.test(entry)) {
      out.push(path);
    }
  }
  return out;
}

export function scanRepo(dir) {
  const problems = [];
  for (const file of analyticsFiles(dir)) {
    const allowDirectPush = file.endsWith('analytics-core.ts');
    for (const problem of scanSource(readFileSync(file, 'utf8'), { allowDirectPush })) {
      problems.push(`${file}: ${problem}`);
    }
  }
  return problems;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const problems = scanRepo('apps/web/src/lib/analytics');
  if (problems.length) {
    console.error(problems.join('\n'));
    process.exit(1);
  }
  console.log('Analytics PII guard: no banned keys, no direct dataLayer.push');
}
