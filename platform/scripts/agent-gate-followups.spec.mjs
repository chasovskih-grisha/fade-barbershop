// Tests for the follow-up work on the gate: scoped review, epic closure, the
// baseline ledger, content-bound evidence, one-commit bulk archiving, and the
// reusable coverage check.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import {
  backfillArchiveBookkeeping,
  bulkArchive,
  inScope,
  normalizePlanPath,
  planProblemCode,
  qaBody,
  qaPasses,
  summaryLine,
  unfinishedDoneItems,
} from './agent-gate.mjs';
import {
  baselineDelta,
  checkAgainstBaseline,
  failureLines,
  readBaseline,
  recordBaseline,
} from './gate-baseline.mjs';
import { evidenceLines, hashDrift, hashFiles, recordedHashes } from './gate-evidence.mjs';
import { missingFrom, requireCoverage } from './validate-docs/coverage.mjs';
import { useTestRoot, resetContext, errors } from './validate-docs/context.mjs';

const git = (repo, args) =>
  execFileSync('git', ['-C', repo, ...args], {
    encoding: 'utf8',
    env: {
      ...process.env,
      GIT_AUTHOR_NAME: 'test',
      GIT_AUTHOR_EMAIL: 'test@example.com',
      GIT_COMMITTER_NAME: 'test',
      GIT_COMMITTER_EMAIL: 'test@example.com',
    },
  });

const tempRepo = () => {
  const root = mkdtempSync(join(tmpdir(), 'gate-followup-'));
  git(root, ['init', '-b', 'stage']);
  mkdirSync(join(root, 'backlog', 'index'), { recursive: true });
  mkdirSync(join(root, 'backlog', 'tasks'), { recursive: true });
  mkdirSync(join(root, 'backlog', 'journal'), { recursive: true });
  writeFileSync(
    join(root, 'backlog', 'index', 'm0.md'),
    '| [T-1](../tasks/T-1.md) | First | — | backend | middle | done |\n'
  );
  writeFileSync(join(root, 'backlog', 'tasks', 'T-1.md'), '# T-1\n\n- **Tags**: backend\n');
  writeFileSync(join(root, 'backlog', 'journal', '2026-12.md'), '# Journal\n\n');
  git(root, ['add', '.']);
  git(root, ['commit', '-m', 'init']);
  return root;
};

test('a review ignores files the plan never names', () => {
  const planned = [normalizePlanPath('apps/web/src/gift/'), 'apps/api/src/billing/x.ts'];
  assert.equal(inScope('apps/web/src/gift/GiftNominalPicker.tsx', planned), true);
  assert.equal(inScope('apps/api/src/billing/x.ts', planned), true);
  // Someone else's half-finished module in the same tree.
  assert.equal(inScope('apps/api/src/loyalty/loyalty.reader.ts', planned), false);
  assert.equal(inScope('apps/mobile/src/lib/distance.ts', planned), false);
  // Bookkeeping always belongs to the row.
  assert.equal(inScope('backlog/index/m1.md', planned), true);
});

test('normalizePlanPath strips the workspace prefix and the trailing slash', () => {
  assert.equal(normalizePlanPath('platform/apps/web/src/gift/'), 'apps/web/src/gift');
  assert.equal(normalizePlanPath('apps/api/src/x.ts'), 'apps/api/src/x.ts');
});

test('done sees the unticked items of its own promise', () => {
  const text = '# T\n\n## Done\n\n- [ ] Slices a and b are `done`\n- [x] Shipped\n- [ ] Docs pass\n';
  assert.deepEqual(unfinishedDoneItems(text), ['Slices a and b are `done`', 'Docs pass']);
  assert.deepEqual(unfinishedDoneItems('# T\n\n## Done\n\n- [x] Shipped\n'), []);
});

test('a plan that names another seat product path is flagged', () => {
  const text = [
    '## Implementation plan',
    '',
    'Paths:',
    '- apps/web/src/gift/page.tsx',
    '- packages/ui/src/gift/GiftCard.tsx',
    '- apps/web/src/gift/__tests__/gift-card.spec.tsx',
    '',
    'Checks:',
    '- pnpm --filter @fade/web exec jest apps/web/src/gift/__tests__/gift-card.spec.tsx',
    '',
  ].join('\n');
  const frontend = { owns: ['apps/web'], except: [] };
  const every = { owns: ['apps/web', 'packages/ui'], except: [] };
  assert.equal(planProblemCode(text, frontend, frontend, every), 'plan-foreign-path');
  // Without the ownership map the plan still looks runnable: that is the bug.
  assert.equal(planProblemCode(text, frontend, frontend), null);
});

test('the README summary is derived, not maintained by hand', () => {
  const rows = [
    { status: 'todo' },
    { status: 'todo' },
    { status: 'done' },
  ];
  const line = summaryLine(rows, { date: new Date('2026-12-02T00:00:00Z') });
  assert.match(line, /Статус на \*\*2026-12-02\*\*: 3 задач в індексі; статуси: 2 `todo`, 1 `done`\./);
  const withTotals = summaryLine(rows, {
    date: new Date('2026-12-02T00:00:00Z'),
    totals: { top: 2, slices: 1, totalSp: 4384 },
  });
  assert.match(withTotals, /3 задач в індексі \(2 топ-рівневі задачі \+ 1 слайсів\)/);
  assert.match(withTotals, /\*\*4 384 SP\*\* загалом/);
});

test('the baseline reports what is new and what got fixed', () => {
  const known = ['docs/a.md: missing', 'docs/b.md: missing'];
  const current = ['docs/a.md: missing', 'docs/c.md: missing'];
  assert.deepEqual(baselineDelta(known, current), {
    added: ['docs/c.md: missing'],
    fixed: ['docs/b.md: missing'],
  });
  assert.deepEqual(failureLines(' a \n\n b \n'), ['a', 'b']);
});

test('a baseline round-trips through the repo', () => {
  const root = mkdtempSync(join(tmpdir(), 'baseline-'));
  try {
    const saved = readBaseline(root);
    assert.deepEqual(saved, {});
    recordBaseline(root, 'pnpm docs:validate', '✖ 1 error\n  - file missing\n');
    assert.deepEqual(readBaseline(root)['pnpm docs:validate'], ['✖ 1 error', '- file missing']);
    assert.equal(checkAgainstBaseline(root, 'pnpm docs:validate', '✖ 1 error\n  - file missing\n').clean, true);
    assert.equal(
      checkAgainstBaseline(root, 'pnpm docs:validate', '✖ 1 error\n  - other missing\n').clean,
      false
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('evidence is bound to the content it proved, inside the QA section', () => {
  const root = mkdtempSync(join(tmpdir(), 'evidence-'));
  try {
    mkdirSync(join(root, 'apps', 'api'), { recursive: true });
    const product = join(root, 'apps', 'api', 'lock.ts');
    writeFileSync(product, 'export const lock = 1;\n');
    const hashes = hashFiles(root, ['apps/api/lock.ts']);
    const recorded = recordedHashes(qaBody(['node --test x'], hashes));
    assert.deepEqual(Object.keys(recorded), ['apps/api/lock.ts']);
    assert.deepEqual(hashDrift(recorded, hashFiles(root, Object.keys(recorded))), {
      changed: [],
      missing: [],
    });

    writeFileSync(product, 'export const lock = 2;\n');
    assert.deepEqual(hashDrift(recorded, hashFiles(root, Object.keys(recorded))).changed, [
      'apps/api/lock.ts',
    ]);

    rmSync(product);
    assert.deepEqual(hashDrift(recorded, hashFiles(root, Object.keys(recorded))).missing, [
      'apps/api/lock.ts',
    ]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('only a full sha256 line in the QA text counts as evidence', () => {
  const recorded = { 'a.ts': 'a'.repeat(64), 'b.ts': 'b'.repeat(64) };
  const lines = evidenceLines(recorded);
  assert.equal(lines.split('\n').length, 2);
  assert.deepEqual(recordedHashes(`## QA\n\n${lines}\n`), recorded);
  assert.deepEqual(recordedHashes('- evidence: `a.ts` `sha256:short`'), {});
  assert.deepEqual(hashDrift(recorded, { 'a.ts': 'c'.repeat(64) }), {
    changed: ['a.ts'],
    missing: ['b.ts'],
  });
});

test('the evidence lines do not disturb the QA command check', () => {
  const commands = ['node --test x'];
  const text = `## QA\n\n${qaBody(commands, { 'apps/api/lock.ts': 'a'.repeat(64) })}\n`;
  assert.equal(qaPasses(text, commands), true);
  assert.equal(qaPasses('## QA\n\n- nothing ran\n', commands), false);
});

test('coverage names what the inventory misses', () => {
  assert.deepEqual(missingFrom(['a', 'b', 'c'], ['a', 'c']), ['b']);
  assert.deepEqual(missingFrom(new Set(['a']), new Set(['a'])), []);
});

test('coverage failures land in the validator error list', () => {
  try {
    requireCoverage({
      inventory: ['CreateLocationDto'],
      reality: [],
      label: 'docs/map.md',
      describe: (item) => `docs/map.md: «${item}» відсутній`,
    });
    assert.match(errors.join('\n'), /CreateLocationDto/);
  } finally {
    resetContext();
  }
});

test('bulk archive moves every done row in a single commit', () => {
  const root = tempRepo();
  try {
    bulkArchive(root, { push: false, singleCommit: true });
    assert.equal(existsSync(join(root, 'backlog', 'tasks', 'T-1.md')), false);
    const archived = join(root, 'backlog', 'tasks', '_archive');
    assert.equal(existsSync(archived), true);
    const index = execFileSync('cat', [join(root, 'backlog', 'index', 'm0.md')], { encoding: 'utf8' });
    assert.equal(index.includes('[T-1]'), false);
    const log = git(root, ['log', '--oneline']).trim().split('\n');
    assert.equal(log.length, 2, 'one archive commit, not one per row');
    assert.match(log[0], /archive: 1 done tasks/);
    // The same records the per-row path writes, in that one commit.
    const history = readFileSync(join(root, 'backlog', '.archive-history.jsonl'), 'utf8').trim();
    assert.match(history, /\| T-1 \| gate \| archived via gate \(reason: completed\)$/);
    const deps = JSON.parse(readFileSync(join(archived, 'deps.json'), 'utf8'));
    assert.deepEqual(Object.keys(deps), ['T-1']);
    assert.equal(deps['T-1'].status, 'done');
    assert.equal(deps['T-1'].reason, 'completed');
    assert.equal(git(root, ['status', '--porcelain']).trim(), '', 'records are committed, not left dirty');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('backfill writes the records an earlier bulk archive skipped, once', () => {
  const root = tempRepo();
  try {
    bulkArchive(root, { push: false, singleCommit: true });
    rmSync(join(root, 'backlog', '.archive-history.jsonl'));
    rmSync(join(root, 'backlog', 'tasks', '_archive', 'deps.json'));
    const day = new Date().toISOString().slice(0, 10);
    assert.deepEqual(backfillArchiveBookkeeping(root, { date: day, push: false }), {
      entries: 1,
      missing: 1,
    });
    // A second run has nothing left to write and makes no commit.
    const commits = git(root, ['rev-list', '--count', 'HEAD']).trim();
    assert.deepEqual(backfillArchiveBookkeeping(root, { date: day, push: false }), {
      entries: 1,
      missing: 0,
    });
    assert.equal(git(root, ['rev-list', '--count', 'HEAD']).trim(), commits);
    const history = readFileSync(join(root, 'backlog', '.archive-history.jsonl'), 'utf8').trim().split('\n');
    assert.equal(history.length, 1);
    assert.match(history[0], /\| T-1 \| gate-backfill \| archived via gate \(reason: completed\)$/);
    const deps = JSON.parse(readFileSync(join(root, 'backlog', 'tasks', '_archive', 'deps.json'), 'utf8'));
    assert.equal(deps['T-1'].reason, 'completed');
    assert.equal(git(root, ['status', '--porcelain']).trim(), '');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('useTestRoot keeps coverage fixtures isolated', () => {
  const dir = mkdtempSync(join(tmpdir(), 'coverage-'));
  try {
    useTestRoot(dir);
    assert.deepEqual(missingFrom([], []), []);
  } finally {
    resetContext();
    rmSync(dir, { recursive: true, force: true });
  }
});
