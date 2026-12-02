#!/usr/bin/env node
// T-4860: cross-task ownership conflict detection — when two in_progress tasks
// name overlapping owned paths in their implementation plans, warn before they
// diverge and create merge conflicts.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parseRows } from './backlog-doctor.mjs';
import { dependencyIds } from './agent-gate.mjs';

function ownedPaths(text) {
  const planMatch = text.match(/### Implementation plan\s*\n([\s\S]*?)(?=\n### |\n## |$)/);
  const plan = planMatch ? planMatch[1] : '';
  const paths = new Set();
  for (const m of plan.matchAll(/`([^`]+\.[a-zA-Z]+)`/g)) {
    paths.add(m[1]);
  }
  return paths;
}

export function detectConflicts(rows, taskText) {
  const inProgress = rows.filter((r) => r.status === 'in_progress');
  const conflicts = [];
  for (let i = 0; i < inProgress.length; i++) {
    for (let j = i + 1; j < inProgress.length; j++) {
      const a = inProgress[i];
      const b = inProgress[j];
      const pathsA = ownedPaths(taskText(a.slug));
      const pathsB = ownedPaths(taskText(b.slug));
      const overlap = [...pathsA].filter((p) => pathsB.has(p));
      if (overlap.length > 0) {
        conflicts.push({ a: a.id, b: b.id, paths: overlap });
      }
    }
  }
  return conflicts;
}

if (process.argv[1]?.endsWith('check-task-conflicts.mjs')) {
  const indexDir = join(process.cwd(), 'backlog/index');
  const tasksDir = join(process.cwd(), 'backlog/tasks');
  const rows = readdirSync(indexDir)
    .filter((f) => f.endsWith('.md'))
    .flatMap((f) => parseRows(readFileSync(join(indexDir, f), 'utf8'), `backlog/index/${f}`));
  const text = new Map(
    readdirSync(tasksDir)
      .filter((f) => f.endsWith('.md'))
      .map((f) => [f.slice(0, -3), readFileSync(join(tasksDir, `${f}`), 'utf8')])
  );
  const taskText = (slug) => text.get(slug) ?? '';
  const conflicts = detectConflicts(rows, taskText);
  if (conflicts.length === 0) {
    console.log('✓ no cross-task ownership conflicts');
  } else {
    for (const c of conflicts) {
      console.warn(`⚠ ${c.a} ↔ ${c.b}: shared paths ${c.paths.join(', ')}`);
    }
    process.exit(1);
  }
}
