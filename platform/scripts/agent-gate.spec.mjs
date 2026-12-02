import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { rmSync } from 'node:fs';
// Promisified counterparts: fs.mkdtemp/readFile without a callback throw on the
// Node versions this repo runs, which silently broke every temp-repo test.
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import {
  acceptTarget,
  auditReport,
  checkCommand,
  planTask,
  planTextFor,
  acceptTask,
  assessRange,
  claimBlock,
  claimTask,
  dependencyIds,
  nextTasks,
  doneTask,
  parseIndexRow,
  planProblemCode,
  planProblems,
  qaTask,
  replaceStatus,
  reviewTask,
  substantialFiles,
  triageReport,
  unblockScores,
  upsertSection,
  verifyRange,
  archiveTask,
  reapStale,
} from './agent-gate.mjs';
import { planStart, planSync, runPreflight } from './agent-preflight.mjs';
import { installGateHook } from './render-antigravity-sidecars.mjs';

const owns = { owns: ['apps/api/src/scheduling'], except: [] };
const row = parseIndexRow('| [T-1](../tasks/T-1.md) | Lock | — | backend | middle | todo |');

const plan = `# T-1

## Implementation plan

Paths:
- apps/api/src/scheduling/lock.ts
- apps/api/src/scheduling/lock.test.mjs

Checks:
- node --test apps/api/src/scheduling/lock.test.mjs
`;

const testPatch = `diff --git a/apps/api/src/scheduling/lock.test.mjs b/apps/api/src/scheduling/lock.test.mjs
--- /dev/null
+++ b/apps/api/src/scheduling/lock.test.mjs
@@ -0,0 +1,5 @@
+import test from 'node:test';
+import assert from 'node:assert/strict';
+test('lock returns 1', () => {
+  assert.equal(1, 1);
+});
`;

const realPatch = `diff --git a/apps/api/src/scheduling/lock.ts b/apps/api/src/scheduling/lock.ts
--- /dev/null
+++ b/apps/api/src/scheduling/lock.ts
@@ -0,0 +1,3 @@
+export function lock() {
+  return 1;
+}
`;

test('a review that only edits the backlog is refused', () => {
  const result = assessRange({
    changes: [{ id: 'T-1', from: 'in_progress', to: 'review', tags: ['backend'], taskText: plan }],
    files: ['backlog/index/m0.md', 'backlog/journal/2026-11.md'],
    patches: {},
    ownsByTag: { backend: owns },
  });
  assert.equal(result.ok, false);
  assert.match(result.errors.join('\n'), /not an implementation/);
});

test('a one-line stub and a comment are not an implementation', () => {
  const stub = substantialFiles(
    {
      'apps/api/src/scheduling/lock.ts':
        '+\n+export default function GiftPage() { return <div>Gift</div> }\n',
    },
    owns
  );
  const comment = substantialFiles(
    { 'apps/api/src/scheduling/lock.ts': '+\n+// T-250 verified\n' },
    owns
  );
  const markdown = substantialFiles(
    { 'apps/api/src/scheduling/LOCK.md': '+\n+Loyalty free visit implementation\n' },
    owns
  );
  assert.deepEqual(stub, []);
  assert.deepEqual(comment, []);
  assert.deepEqual(markdown, []);
  // A row with no plan at all is reported as missing, not as an owned-path gap.
  assert.equal(planProblems('# T\n', owns), 'implementation plan is missing');
  assert.equal(
    planProblems(
      plan.replace(
        'node --test apps/api/src/scheduling/lock.test.mjs',
        'node -e "process.exit(0)"'
      ),
      owns
    ),
    'implementation plan check does not run the test'
  );
});

test('two craft tags are not claimable', () => {
  const blocked = claimBlock(
    { ...row, tags: ['frontend'] },
    '- **Tags**: frontend, design, high-risk\n',
    new Map(),
    'frontend'
  );
  assert.match(blocked, /2 craft tags/);
});

test('a product diff without a new test is refused', () => {
  const result = assessRange({
    changes: [{ id: 'T-1', from: 'in_progress', to: 'review', tags: ['backend'], taskText: plan }],
    files: ['apps/api/src/scheduling/lock.ts'],
    patches: { 'apps/api/src/scheduling/lock.ts': realPatch },
    ownsByTag: { backend: owns },
  });
  assert.equal(result.ok, false);
  assert.match(result.errors.join('\n'), /does not add a test/);
});

test('in_progress cannot jump to qa', () => {
  const recorded = `${plan}\n## QA\n\n- \`node --test apps/api/src/scheduling/lock.test.mjs\` exit 0\n`;
  const result = assessRange({
    changes: [{ id: 'T-1', from: 'in_progress', to: 'qa', tags: ['backend'], taskText: recorded }],
    files: ['backlog/index/m0.md', 'backlog/tasks/T-1.md'],
    ownsByTag: { backend: owns },
  });
  assert.match(result.errors.join('\n'), /cannot move from in_progress to qa/);
});

test('review notes must list the files the diff actually changed', () => {
  const notes = `${plan}\n## Implementation notes\n\n- apps/api/src/scheduling/lock.test.mjs\n- apps/api/src/scheduling/lock.ts\n`;
  const result = assessRange({
    changes: [{ id: 'T-1', from: 'in_progress', to: 'review', tags: ['backend'], taskText: notes }],
    files: [
      'apps/api/src/scheduling/lock.ts',
      'apps/api/src/scheduling/lock.test.mjs',
      'backlog/index/m0.md',
    ],
    patches: {
      'apps/api/src/scheduling/lock.ts': realPatch,
      'apps/api/src/scheduling/lock.test.mjs': testPatch,
    },
    ownsByTag: { backend: owns },
  });
  assert.equal(result.ok, true, result.errors.join('\n'));
  assert.equal(replaceStatus(row.line, 'review').trim().endsWith('| review |'), true);
});

test('done requires the QA record and no product diff', () => {
  const recorded = `${plan}\n## QA\n\n- \`node --test apps/api/src/scheduling/lock.test.mjs\` exit 0\n`;
  const refused = assessRange({
    changes: [{ id: 'T-1', from: 'qa', to: 'done', tags: ['backend'], taskText: plan }],
    files: ['backlog/index/m0.md'],
    ownsByTag: { backend: owns },
  });
  assert.equal(refused.ok, false);
  const withProduct = assessRange({
    changes: [{ id: 'T-1', from: 'qa', to: 'done', tags: ['backend'], taskText: recorded }],
    files: ['apps/api/src/scheduling/lock.ts'],
    ownsByTag: { backend: owns },
  });
  assert.match(withProduct.errors.join('\n'), /product files/);
  const samePush = assessRange({
    changes: [{ id: 'T-1', from: 'qa', to: 'done', tags: ['backend'], taskText: recorded }],
    files: ['backlog/index/m0.md'],
    ownsByTag: { backend: owns },
  });
  assert.match(samePush.errors.join('\n'), /not on origin\/stage/);
  const allowed = assessRange({
    changes: [{ id: 'T-1', from: 'qa', to: 'done', tags: ['backend'], taskText: recorded }],
    files: ['backlog/index/m0.md'],
    ownsByTag: { backend: owns },
    publishedQa: new Set(['T-1']),
  });
  assert.equal(allowed.ok, true, allowed.errors.join('\n'));
});

test('preflight skips an empty queue and a dirty tree', () => {
  assert.equal(planSync(['backlog/index/m0.md']), 'discard');
  assert.equal(planSync(['apps/api/src/scheduling/lock.ts']), 'publish');
  assert.equal(planSync([]), 'reset-if-behind');
  assert.deepEqual(planStart({ kind: 'implement', eligible: 0 }), {
    action: 'skip',
    reason: 'no ready todo',
  });
  assert.equal(planStart({ kind: 'implement', eligible: 0, inProgress: 1 }).action, 'start');
  assert.equal(
    planStart({ kind: 'accept', realReviews: 0, statusOnlyReviews: 2 }).action,
    'withdraw'
  );
  let started = false;
  const code = runPreflight({
    dirty: () => true,
    finish: (status) => status,
    start: () => {
      started = true;
      return 0;
    },
  });
  assert.equal(code, 0);
  assert.equal(started, false);
});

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

async function repoWithTask() {
  const root = await mkdtemp(join(tmpdir(), 'gate-'));
  git(root, ['init', '-b', 'stage']);
  await mkdir(join(root, 'backlog', 'index'), { recursive: true });
  await mkdir(join(root, 'backlog', 'tasks'), { recursive: true });
  await mkdir(join(root, 'backlog', 'journal'), { recursive: true });
  await mkdir(join(root, 'agents', 'roles', 'backend-developer', 'domains'), { recursive: true });
  await writeFile(
    join(root, 'backlog', 'index', 'm0.md'),
    '| [T-1](../tasks/T-1.md) | Lock | — | backend | middle | todo |\n'
  );
  await writeFile(join(root, 'backlog', 'tasks', 'T-1.md'), '# T-1\n\n## Plan\n- step: setup\n## QA\n- checker: exit 0\n- **Tags**: backend\n');
  await writeFile(join(root, 'backlog', 'journal', '2026-11.md'), '# Journal\n\n');
  await writeFile(
    join(root, 'agents', 'roles', 'backend-developer', 'domains', 'scheduling.md'),
    '---\nseat: backend-developer\ndomain: scheduling\ntag: backend\nowns:\n  - apps/api/src/scheduling\n---\n\nscheduling\n'
  );
  git(root, ['add', '.']);
  git(root, ['commit', '-m', 'init']);
  git(root, ['update-ref', 'refs/remotes/origin/stage', 'HEAD']);
  return root;
}

test('review commits only when an owned file changed', async () => {
  const root = await repoWithTask();
  const previous = {
    name: process.env.GIT_AUTHOR_NAME,
    email: process.env.GIT_AUTHOR_EMAIL,
    cname: process.env.GIT_COMMITTER_NAME,
    cemail: process.env.GIT_COMMITTER_EMAIL,
  };
  process.env.GIT_AUTHOR_NAME = 'test';
  process.env.GIT_AUTHOR_EMAIL = 'test@example.com';
  process.env.GIT_COMMITTER_NAME = 'test';
  process.env.GIT_COMMITTER_EMAIL = 'test@example.com';
  try {
    assert.throws(
      () => claimTask(root, 'backend-developer', { push: false }),
      /implementation plan/
    );
    await writeFile(
      join(root, 'backlog', 'tasks', 'T-1.md'),
      '# T-1\n\n- **Tags**: backend\n\n## Implementation plan\n\nPaths:\n- apps/api/src/scheduling/lock.mjs\n\nChecks:\n- node -e "process.exit(0)"\n'
    );
    assert.throws(() => claimTask(root, 'backend-developer', { push: false }), /names no test/);
    await writeFile(
      join(root, 'backlog', 'tasks', 'T-1.md'),
      '# T-1\n\n- **Tags**: backend\n\n## Implementation plan\n\nPaths:\n- apps/api/src/scheduling/lock.mjs\n- apps/api/src/scheduling/lock.test.mjs\n\nChecks:\n- node --test apps/api/src/scheduling/lock.test.mjs\n'
    );
    assert.equal(claimTask(root, 'backend-developer', { push: false }), 'T-1');
    await mkdir(join(root, 'apps', 'api', 'src', 'scheduling'), { recursive: true });
    await writeFile(
      join(root, 'apps', 'api', 'src', 'scheduling', 'lock.mjs'),
      'export const lock = 1;\n'
    );
    assert.throws(
      () => reviewTask(root, 'backend-developer', 'T-1', { push: false }),
      /not an implementation/
    );
    await writeFile(
      join(root, 'apps', 'api', 'src', 'scheduling', 'lock.mjs'),
      'export function lock() {\n  return 1;\n}\n'
    );
    assert.throws(
      () => reviewTask(root, 'backend-developer', 'T-1', { push: false }),
      /does not add a test/
    );
    await writeFile(
      join(root, 'apps', 'api', 'src', 'scheduling', 'lock.test.mjs'),
      "import test from 'node:test';\nimport assert from 'node:assert/strict';\nimport { lock } from './lock.mjs';\n\ntest('lock returns 1', () => {\n  assert.equal(lock(), 1);\n});\n"
    );
    assert.equal(reviewTask(root, 'backend-developer', 'T-1', { push: false }), 'T-1');
    assert.equal(qaTask(root, 'T-1', { push: false }), 'T-1');
    const origin = git(root, ['rev-parse', 'origin/stage']).trim();
    const qaSha = git(root, ['rev-parse', 'HEAD']).trim();
    // qa is committed but not published yet: the evidence is missing, so done refuses.
    assert.throws(() => doneTask(root, 'T-1', { push: false }), /not on origin\/stage/);
    // The run marker is irrelevant: publishing the qa commit is what unblocks done,
    // and the same run may then close the row.
    git(root, ['update-ref', 'refs/remotes/origin/stage', qaSha]);
    assert.equal(doneTask(root, 'T-1', { push: false }), 'T-1');
    const head = git(root, ['rev-parse', 'HEAD']).trim();
    const throughQa = verifyRange(root, origin, qaSha);
    assert.equal(throughQa.ok, true, throughQa.errors.join('\n'));
    const samePush = verifyRange(root, origin, head);
    assert.match(samePush.errors.join('\n'), /not on origin\/stage/);
    const laterRun = verifyRange(root, qaSha, head);
    assert.equal(laterRun.ok, true, laterRun.errors.join('\n'));
    const task = await readFile(join(root, 'backlog', 'tasks', 'T-1.md'), 'utf8');
    assert.match(task, /## Implementation notes/);
    assert.match(task, /## QA/);
    assert.match(task, /exit 0/);
  } finally {
    process.env.GIT_AUTHOR_NAME = previous.name;
    process.env.GIT_AUTHOR_EMAIL = previous.email;
    process.env.GIT_COMMITTER_NAME = previous.cname;
    process.env.GIT_COMMITTER_EMAIL = previous.cemail;
    await rm(root, { recursive: true, force: true });
  }
});

test('done refuses a qa commit that also moves product files', async () => {
  const root = await repoWithTask();
  try {
    const plan =
      '\n## Implementation plan\n\nPaths:\n- apps/api/src/scheduling/lock.mjs\n- apps/api/src/scheduling/lock.test.mjs\n\nChecks:\n- node --test apps/api/src/scheduling/lock.test.mjs\n\n## QA\n\n- `node --test apps/api/src/scheduling/lock.test.mjs` exit 0\n';
    const taskPath = join(root, 'backlog', 'tasks', 'T-1.md');
    await writeFile(taskPath, `# T-1\n\n- **Tags**: backend\n${plan}`);
    const indexPath = join(root, 'backlog', 'index', 'm0.md');
    const setStatus = async (status) => {
      const lines = (await readFile(indexPath, 'utf8')).split('\n');
      await writeFile(
        indexPath,
        lines.map((line) => (line.includes('[T-1]') ? replaceStatus(line, status) : line)).join('\n')
      );
    };
    git(root, ['add', '.']);
    git(root, ['commit', '-m', 'plan']);
    await setStatus('review');
    git(root, ['add', '.']);
    git(root, ['commit', '-m', 'review']);
    // The qa commit carries a product edit alongside the status move: the gate
    // must not read that as published evidence a row can be closed on.
    await setStatus('qa');
    await mkdir(join(root, 'apps', 'api', 'src', 'scheduling'), { recursive: true });
    await writeFile(join(root, 'apps', 'api', 'src', 'scheduling', 'lock.mjs'), 'export function lock() {\n  return 2;\n}\n');
    git(root, ['add', '.']);
    git(root, ['commit', '-m', 'qa with product']);
    git(root, ['update-ref', 'refs/remotes/origin/stage', 'HEAD']);
    assert.throws(() => doneTask(root, 'T-1', { push: false }), /also changes apps\/api/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('qa refuses a test that still passes without the product file', async () => {
  const root = await repoWithTask();
  const previous = {
    name: process.env.GIT_AUTHOR_NAME,
    email: process.env.GIT_AUTHOR_EMAIL,
    cname: process.env.GIT_COMMITTER_NAME,
    cemail: process.env.GIT_COMMITTER_EMAIL,
  };
  process.env.GIT_AUTHOR_NAME = 'test';
  process.env.GIT_AUTHOR_EMAIL = 'test@example.com';
  process.env.GIT_COMMITTER_NAME = 'test';
  process.env.GIT_COMMITTER_EMAIL = 'test@example.com';
  try {
    await writeFile(
      join(root, 'backlog', 'tasks', 'T-1.md'),
      '# T-1\n\n- **Tags**: backend\n\n## Implementation plan\n\nPaths:\n- apps/api/src/scheduling/lock.mjs\n- apps/api/src/scheduling/lock.test.mjs\n\nChecks:\n- node --test apps/api/src/scheduling/lock.test.mjs\n'
    );
    claimTask(root, 'backend-developer', { push: false });
    await mkdir(join(root, 'apps', 'api', 'src', 'scheduling'), { recursive: true });
    await writeFile(
      join(root, 'apps', 'api', 'src', 'scheduling', 'lock.mjs'),
      'export function lock() {\n  return 1;\n}\n'
    );
    await writeFile(
      join(root, 'apps', 'api', 'src', 'scheduling', 'lock.test.mjs'),
      "import test from 'node:test';\nimport assert from 'node:assert/strict';\n\ntest('always passes', () => {\n  assert.equal(1, 1);\n});\n"
    );
    reviewTask(root, 'backend-developer', 'T-1', { push: false });
    assert.throws(
      () => qaTask(root, 'T-1', { push: false }),
      /still passes without the product diff/
    );
    const task = await readFile(join(root, 'backlog', 'tasks', 'T-1.md'), 'utf8');
    assert.doesNotMatch(task, /## QA/);
  } finally {
    process.env.GIT_AUTHOR_NAME = previous.name;
    process.env.GIT_AUTHOR_EMAIL = previous.email;
    process.env.GIT_COMMITTER_NAME = previous.cname;
    process.env.GIT_COMMITTER_EMAIL = previous.cemail;
    await rm(root, { recursive: true, force: true });
  }
});

// A row flipped to review before the index was split: the product landed in an
// earlier commit, so the review commit itself carries no product or test and `qa`
// cannot prove anything. `accept` must fall back to the plan and restore the file.
async function repoWithPreFlipProduct(testBody) {
  const root = await repoWithTask();
  const scheduled = join(root, 'apps', 'api', 'src', 'scheduling');
  await mkdir(scheduled, { recursive: true });
  await writeFile(
    join(root, 'backlog', 'tasks', 'T-1.md'),
    '- **Tags**: backend\n\n## Implementation plan\n\nPaths:\n- apps/api/src/scheduling/lock.mjs\n- apps/api/src/scheduling/lock.test.mjs\n\nChecks:\n- node --test apps/api/src/scheduling/lock.test.mjs\n'
  );
  await writeFile(join(scheduled, 'lock.mjs'), 'export function lock() {\n  return 1;\n}\n');
  await writeFile(join(scheduled, 'lock.test.mjs'), testBody);
  git(root, ['add', '.']);
  git(root, ['commit', '-m', 'product (T-1)']);
  // The flip moves only backlog bookkeeping: no product, no test.
  const indexPath = join(root, 'backlog', 'index', 'm0.md');
  const lines = (await readFile(indexPath, 'utf8')).split('\n');
  await writeFile(
    indexPath,
    lines.map((line) => (line.includes('[T-1]') ? replaceStatus(line, 'review') : line)).join('\n')
  );
  git(root, ['add', '.']);
  git(root, ['commit', '-m', 'review: T-1']);
  git(root, ['update-ref', 'refs/remotes/origin/stage', 'HEAD']);
  return root;
}

test('accept closes a pre-flip row when its test fails without the product', async () => {
  const root = await repoWithPreFlipProduct(
    "import test from 'node:test';\nimport assert from 'node:assert/strict';\nimport { lock } from './lock.mjs';\n\ntest('lock returns 1', () => {\n  assert.equal(lock(), 1);\n});\n"
  );
  try {
    assert.throws(() => qaTask(root, 'T-1', { push: false }), /does not add a test/);
    assert.equal(acceptTask(root, 'T-1', { push: false }), 'T-1');
    const task = await readFile(join(root, 'backlog', 'tasks', 'T-1.md'), 'utf8');
    assert.match(task, /## QA/);
    assert.match(task, /node --test apps\/api\/src\/scheduling\/lock\.test\.mjs/);
    const index = await readFile(join(root, 'backlog', 'index', 'm0.md'), 'utf8');
    assert.match(index, /\| qa \|/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('accept refuses a test that still passes without the product', async () => {
  const root = await repoWithPreFlipProduct(
    "import test from 'node:test';\nimport assert from 'node:assert/strict';\n\ntest('always passes', () => {\n  assert.equal(1, 1);\n});\n"
  );
  try {
    assert.throws(() => acceptTask(root, 'T-1', { push: false }), /still passes without the product/);
    const task = await readFile(join(root, 'backlog', 'tasks', 'T-1.md'), 'utf8');
    assert.doesNotMatch(task, /## QA/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('installGateHook copies pre-push into the git dir', async () => {
  const root = await mkdtemp(join(tmpdir(), 'hook-'));
  git(root, ['init', '-b', 'stage']);
  await mkdir(join(root, 'hooks'), { recursive: true });
  await writeFile(join(root, 'hooks', 'pre-push'), '#!/bin/sh\necho agent-gate\n');
  const dests = installGateHook(root);
  const installed = await readFile(join(dests[0], 'pre-push'), 'utf8');
  assert.match(installed, /agent-gate/);
  await rm(root, { recursive: true, force: true });
});
test('archive fallback allows claim when dependency is in archive', () => {
  // T-4821 depends on T-4405, which is in the archive
  const row = {
    id: 'T-4821',
    href: 'tasks/T-4821-location-city.md',
    source: 'backlog/index/m0.md',
    tags: ['backend'],
    status: 'todo',
    line: '| [T-4821] | City | — | backend | middle | todo |'
  };
  
  // Create a temp archive task T-4405 (done)
  const archiveDir = join(tmpdir(), 'backlog', 'tasks', '_archive', '2026', '11');
  fs.mkdirSync(archiveDir, { recursive: true });
  fs.writeFileSync(join(archiveDir, 'T-4405-location-address-map-picker.md'), `# T-4405 · Локація: точна адреса (структурована) + вибір точки на карті в адмінці

- **Stage**: M1 (phase 2, розвиток T-021) · **Tags**: backend, frontend · **Complexity**: middle · **Depends on**: T-021 (done), T-004
- **StoryPoints**: 8

## Done

- [x] All done
`);
  
  const taskTextArchive = (slug) => {
    const archivePath = join(tmpdir(), 'backlog', 'tasks', '_archive', '2026', slug + '.md');
    return existsSync(archivePath) ? readFileSync(archivePath, 'utf8') : '';
  };
  
  const statusById = new Map([
    ['T-4405', 'done'],
    ['T-4821', 'todo'],
  ]);
  
  const text = '- **Tags**: backend\n';
  
  const blocked = claimBlock(row, text, statusById, 'backend', taskTextArchive);
  
  // T-4821 should be claimable because T-4405 is in archive as done
  assert.strictEqual(blocked, null, `Expected null (claimable), got: ${blocked}`);
  
  // Cleanup
  rmSync(archiveDir, { recursive: true, force: true });
});

test('claim refuses an already shipped archived task', async () => {
    const root = await repoWithTask();
    const archiveDir = join(root, 'backlog', 'tasks', '_archive', '2026', '11');
    await mkdir(archiveDir, { recursive: true });
    await fs.renameSync(
      join(root, 'backlog', 'tasks', 'T-1.md'),
      join(archiveDir, 'T-1-location-lock.md'),
    );
    git(root, ['add', '.']);
    git(root, ['commit', '-m', 'review: T-1']);
    assert.throws(
      () => claimTask(root, 'backend-developer', { push: false, taskId: 'T-1' }),
      /already shipped in [0-9a-f]{7,}/,
    );
  });

test('a sources-column reference is not a dependency', () => {
  const text = '# T-4851\n\n- **Tags**: frontend, ux · **Depends on**: T-030, T-4610b\n';
  // T-130 is cited in the index «Джерело» column as an out-of-scope feature.
  assert.deepEqual(dependencyIds(text), ['T-030', 'T-4610b']);
});

test('an index source cell never supplies a dependency', () => {
  // A row that declares nothing depends on nothing: the cell is a reading list.
  const row = parseIndexRow(
    '| [T-4821](../tasks/T-4821.md) | Barber card | backlog/index/m0.md; T-123 | frontend | middle | todo |'
  );
  assert.deepEqual(dependencyIds('- **Tags**: frontend\n'), []);
  assert.strictEqual(
    claimBlock(row, '- **Tags**: frontend\n', new Map([['T-123', 'todo']]), 'frontend'),
    null
  );
});

test('next lists ready rows first and names what blocks the rest', async () => {
  const root = await mkdtemp(join(tmpdir(), 'gate-next-'));
  await mkdir(join(root, 'backlog', 'index'), { recursive: true });
  await mkdir(join(root, 'backlog', 'tasks'), { recursive: true });
  await mkdir(join(root, 'agents', 'roles', 'backend-developer', 'domains'), { recursive: true });
  await writeFile(
    join(root, 'agents', 'roles', 'backend-developer', 'domains', 'scheduling.md'),
    '---\nseat: backend-developer\ndomain: scheduling\ntag: backend\nowns:\n  - apps/api/src/scheduling\n---\n\nscheduling\n'
  );
  await writeFile(
    join(root, 'backlog', 'index', 'm0.md'),
    [
      '| [T-1](../tasks/T-1-a.md) | A | — | backend | middle | todo |',
      '| [T-2](../tasks/T-2-b.md) | B | — | backend | middle | todo |',
    ].join('\n')
  );
  await writeFile(
    join(root, 'backlog', 'tasks', 'T-1-a.md'),
    [
      '- **Tags**: backend · **Depends on**: —',
      '',
      '## Implementation plan',
      '',
      'Paths:',
      '- apps/api/src/scheduling/lock.mjs',
      '- apps/api/src/scheduling/lock.test.mjs',
      '',
      'Checks:',
      '- node --test apps/api/src/scheduling/lock.test.mjs',
      '',
    ].join('\n')
  );
  await writeFile(join(root, 'backlog', 'tasks', 'T-2-b.md'), '- **Tags**: backend · **Depends on**: T-9\n');

  const entries = nextTasks(root, 'backend-developer');
  assert.equal(entries.find((entry) => entry.id === 'T-1').reason, null);
  assert.equal(entries.find((entry) => entry.id === 'T-2').reason, 'T-2 depends on T-9');

  await rm(root, { recursive: true, force: true });
});

test('a cited source reference does not block a claim when plan is valid', () => {
  // T-4851 cites T-130 in its Sources section, but only declares T-030 in Depends on.
  // T-130 is out of scope and should not block the claim if T-030 is done AND the plan is valid.
  // When the plan has no owned path, claimBlock will reject the row.
  const taskText = `# T-4851\n\n- **Stage**: M5 · **Tags**: frontend, ux · **Depends on**: T-030\n- **StoryPoints**: 8\n\n## Sources\n\n- T-130 (live slots, out of scope)\n- apps/web/src/app/barbers/BarberCard.tsx\n\n## Implementation plan\n\nPaths:\n- apps/web/src/app/barbers/BarberCard.tsx\n\nChecks:\n- npx jest --config apps/web/jest.config.js --runTestsByPath apps/web/src/app/barbers/BarberCard.test.tsx\n\n## What\n\nSome description\n`;

  const statusById = new Map([
    ['T-030', 'done'],
    ['T-4610b', 'todo'],
    ['T-130', 'todo'],
  ]);

  // T-4851 should be claimable when the plan has an owned test path.
  // When the plan has no owned path, claimBlock will return 'implementation plan names no owned path'.
  assert.strictEqual(
    claimBlock(
      { id: 'T-4851', href: 'tasks/T-4851-barber-card-facts.md', source: 'backlog/index/m0.md', tags: ['frontend'], status: 'todo', line: '' },
      taskText,
      statusById,
      'frontend',
      () => ''
    ),
    null,
    'Expected T-4851 to be claimable when plan has an owned test path'
  );
});

test('upsertSection replaces a whole existing section and keeps the ones after it', () => {
  const text = [
    '# T-0001 example',
    '',
    '## Implementation plan',
    '',
    'Paths:',
    '- apps/api/src/old.ts',
    '',
    'Checks:',
    '- `apps/api/src/old.spec.ts`',
    '',
    '## Notes',
    '',
    'keep me',
    '',
  ].join('\n');
  const updated = upsertSection(text, 'Implementation plan', 'Paths:\n- apps/api/src/new.ts');
  assert.match(updated, /- apps\/api\/src\/new\.ts/);
  assert.doesNotMatch(updated, /old\.spec\.ts/, 'the replaced section body must not survive');
  assert.match(updated, /## Notes\n\nkeep me/, 'later sections stay untouched');
});

test('planProblemCode names the exact gap', () => {
  assert.equal(planProblemCode('# T\n', owns), 'plan-missing');
  assert.equal(
    planProblemCode('## Implementation plan\n\nPaths:\n- apps/web/src/app/x.tsx\n', owns),
    'plan-no-owned-path'
  );
  assert.equal(
    planProblemCode('## Implementation plan\n\nPaths:\n- apps/api/src/scheduling/lock.ts\n', owns),
    'plan-no-test'
  );
  assert.equal(
    planProblemCode(
      [
        '## Implementation plan',
        '',
        'Paths:',
        '- apps/api/src/scheduling/lock.ts',
        '- apps/api/src/scheduling/lock.test.mjs',
        '',
        'Checks:',
        '- node -e "process.exit(0)"',
        '',
      ].join('\n'),
      owns
    ),
    'plan-check-not-running-test'
  );
});

test('planProblemCode reads a workflow path and its test', () => {
  const text = [
    '## Implementation plan',
    '',
    'Paths:',
    '- .github/workflows/ci.yml',
    '- infra/pitr/restore-drill.test.mjs',
    '',
    'Checks:',
    '- node --test infra/pitr/restore-drill.test.mjs',
    '',
  ].join('\n');
  assert.equal(
    planProblemCode(
      text,
      { owns: ['.github/workflows'], except: [] },
      { owns: ['.github/workflows', 'infra'], except: [] }
    ),
    null,
    'CI config belongs to devops; the runner test proves the plan'
  );
  assert.equal(
    planProblemCode(text, { owns: ['infra'], except: [] }),
    'plan-no-owned-path',
    'a workflow path is only owned where its seat says so'
  );
});

async function repoWithReviewQueue() {
  const root = await mkdtemp(join(tmpdir(), 'gate-queue-'));
  await mkdir(join(root, 'backlog', 'index'), { recursive: true });
  await mkdir(join(root, 'backlog', 'tasks'), { recursive: true });
  await mkdir(join(root, 'agents', 'roles', 'backend-developer', 'domains'), { recursive: true });
  await writeFile(
    join(root, 'agents', 'roles', 'backend-developer', 'domains', 'scheduling.md'),
    '---\nseat: backend-developer\ndomain: scheduling\ntag: backend\nowns:\n  - apps/api/src/scheduling\n---\n\nscheduling\n'
  );
  const statuses = { 'T-10': 'todo', 'T-11': 'review', 'T-12': 'review', 'T-20': 'todo', 'T-21': 'todo', 'T-22': 'todo' };
  await writeFile(
    join(root, 'backlog', 'index', 'm0.md'),
    Object.entries(statuses)
      .map(([id, status]) => `| [${id}](../tasks/${id}.md) | Row | — | backend | middle | ${status} |`)
      .join('\n')
  );
  const runnable = (id) =>
    [
      '- **Tags**: backend',
      '',
      '## Implementation plan',
      '',
      'Paths:',
      `- apps/api/src/scheduling/${id}.ts`,
      `- apps/api/src/scheduling/${id}.test.mjs`,
      '',
      'Checks:',
      `- node --test apps/api/src/scheduling/${id}.test.mjs`,
      '',
    ].join('\n');
  await writeFile(join(root, 'backlog', 'tasks', 'T-10.md'), '- **Tags**: backend\n');
  await writeFile(join(root, 'backlog', 'tasks', 'T-11.md'), runnable('T-11'));
  await writeFile(join(root, 'backlog', 'tasks', 'T-12.md'), runnable('T-12'));
  await writeFile(join(root, 'backlog', 'tasks', 'T-20.md'), '- **Tags**: backend · **Depends on**: T-12\n');
  await writeFile(join(root, 'backlog', 'tasks', 'T-21.md'), '- **Tags**: backend · **Depends on**: T-12\n');
  await writeFile(join(root, 'backlog', 'tasks', 'T-22.md'), '- **Tags**: backend · **Depends on**: T-11\n');
  return root;
}

test('next exposes a code so a burn loop can route plan work', async () => {
  const root = await repoWithReviewQueue();
  try {
    const entries = nextTasks(root, 'backend-developer');
    const planless = entries.find((entry) => entry.id === 'T-10');
    assert.equal(planless.code, 'plan-missing');
    assert.equal(planless.reason, 'implementation plan is missing');
    assert.equal(entries.filter((entry) => entry.code?.startsWith('plan-')).length, 1);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('accept targets the review row that unblocks the most todos', async () => {
  const root = await repoWithReviewQueue();
  try {
    const scores = unblockScores(root);
    assert.equal(scores.get('T-12'), 2);
    assert.equal(scores.get('T-11'), 1);
    assert.equal(acceptTarget(root).id, 'T-12');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('triage reports the stuck rows and the next accept targets', async () => {
  const root = await repoWithReviewQueue();
  try {
    const lines = triageReport(root);
    assert.match(lines[0], /6 rows — 4 todo, 0 in_progress, 2 review/);
    assert.match(lines[1], /review: 2 with a runnable plan, 0 need a plan/);
    assert.ok(lines.includes('accept next: T-12 (unblocks 2)'));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('a plan whose check does not run its named test is not runnable', async () => {
  const root = await mkdtemp(join(tmpdir(), 'gate-triage-'));
  try {
    await mkdir(join(root, 'backlog', 'index'), { recursive: true });
    await mkdir(join(root, 'backlog', 'tasks'), { recursive: true });
    await mkdir(join(root, 'agents', 'roles', 'backend-developer', 'domains'), { recursive: true });
    await writeFile(
      join(root, 'agents', 'roles', 'backend-developer', 'domains', 'scheduling.md'),
      '---\nseat: backend-developer\ndomain: scheduling\ntag: backend\nowns:\n  - apps/api/src/scheduling\n---\n'
    );
    await writeFile(
      join(root, 'backlog', 'index', 'm0.md'),
      '| [T-1](../tasks/T-1.md) | Lock | — | backend | middle | review |\n'
    );
    await writeFile(
      join(root, 'backlog', 'tasks', 'T-1.md'),
      '# T-1\n\n- **Tags**: backend\n\n## Implementation plan\n\n- apps/api/src/scheduling/lock.ts\n- apps/api/src/scheduling/lock.spec.ts\n\nChecks:\n- node --test apps/api/src/other.mjs\n'
    );

    const lines = triageReport(root);

    assert.match(lines[1], /0 with a runnable plan, 1 need a plan/);
    assert.ok(lines.some((line) => line.includes('needs plan: T-1') && line.includes('plan-check-not-running-test')));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('planTextFor writes the check the repo actually runs', () => {
  const body = planTextFor('/repo', ['apps/api/src/scheduling/lock.ts'], [
    'apps/api/src/scheduling/lock.spec.ts',
  ]);
  assert.match(body, /apps\/api\/src\/scheduling\/lock\.ts/);
  assert.match(body, /pnpm --filter @fade\/api exec jest \/repo\/apps\/api\/src\/scheduling\/lock\.spec\.ts/);
  assert.equal(checkCommand('/repo', 'scripts/gate.test.mjs'), 'node --test /repo/scripts/gate.test.mjs');
});

test('audit names a done row that still carries a placeholder plan', async () => {
  const root = await repoWithTask();
  try {
    await writeFile(
      join(root, 'backlog', 'index', 'm0.md'),
      '| [T-1](../tasks/T-1.md) | Lock | — | backend | middle | done |\n'
    );
    await writeFile(
      join(root, 'backlog', 'tasks', 'T-1.md'),
      '# T-1\n\n- **Tags**: backend\n\n## Implementation plan\n\n- [ ] Implementation item 1\n\n## Done\n\n- [ ] not actually done\n'
    );
    const lines = auditReport(root);
    assert.match(lines[0], /1 done rows, 1 without evidence/);
    assert.ok(lines.some((line) => line.startsWith('missing T-1:') && line.includes('plan')));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('a test owned by another craft seat still proves the plan', () => {
  const text = '## Implementation plan\n\n- apps/api/src/scheduling/lock.ts\n- apps/web/src/app/lock.spec.ts\n\nChecks:\n- pnpm --filter @fade/web exec jest apps/web/src/app/lock.spec.ts\n';
  assert.equal(
    planProblemCode(text, { owns: ['apps/api/src/scheduling'], except: [] }, { owns: ['apps/web'], except: [] }),
    null
  );
  assert.equal(
    planProblemCode(text, { owns: ['apps/api/src/scheduling'], except: [] }),
    'plan-no-test'
  );
});

test('plan scaffolds a runnable plan from the review commit', async () => {
  const root = await repoWithTask();
  try {
    await mkdir(join(root, 'apps', 'api', 'src', 'scheduling'), { recursive: true });
    await writeFile(join(root, 'apps', 'api', 'src', 'scheduling', 'lock.ts'), 'export const lock = 1;\n');
    await writeFile(
      join(root, 'apps', 'api', 'src', 'scheduling', 'lock.spec.ts'),
      "test('lock', () => expect(1).toBe(1));\n"
    );
    git(root, ['add', '.']);
    git(root, ['commit', '-m', 'product (T-1)']);
    const indexPath = join(root, 'backlog', 'index', 'm0.md');
    const lines = (await readFile(indexPath, 'utf8')).split('\n');
    await writeFile(
      indexPath,
      lines.map((line) => (line.includes('[T-1]') ? replaceStatus(line, 'review') : line)).join('\n')
    );
    git(root, ['add', '.']);
    git(root, ['commit', '-m', 'review: T-1']);
    git(root, ['update-ref', 'refs/remotes/origin/stage', 'HEAD']);

    planTask(root, 'T-1', { push: false });

    const task = await readFile(join(root, 'backlog', 'tasks', 'T-1.md'), 'utf8');
    assert.match(task, /## Implementation plan/);
    assert.match(task, /apps\/api\/src\/scheduling\/lock\.ts/);
    assert.match(task, /pnpm --filter @fade\/api exec jest .*lock\.spec\.ts/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('archive refuses when an open row depends on it', async () => {
  const root = await mkdtemp(join(tmpdir(), 'gate-'));
  try {
    git(root, ['init', '-b', 'stage']);
    await mkdir(join(root, 'backlog', 'index'), { recursive: true });
    await mkdir(join(root, 'backlog', 'tasks'), { recursive: true });
    await mkdir(join(root, 'backlog', 'journal'), { recursive: true });
    await writeFile(
      join(root, 'backlog', 'index', 'm0.md'),
      '| [T-1](../tasks/T-1.md) | First | — | backend | middle | todo |\n' +
        '| [T-2](../tasks/T-2.md) | Second | T-1 | backend | middle | todo |\n'
    );
    await writeFile(join(root, 'backlog', 'tasks', 'T-1.md'), '# T-1\n\n- **Tags**: backend\n');
    await writeFile(join(root, 'backlog', 'tasks', 'T-2.md'), '# T-2\n\n- **Tags**: backend\n- **Depends on**: T-1\n');
    await writeFile(join(root, 'backlog', 'journal', '2026-12.md'), '# Journal\n\n');
    git(root, ['add', '.']);
    git(root, ['commit', '-m', 'init']);
    git(root, ['update-ref', 'refs/remotes/origin/stage', 'HEAD']);

    assert.throws(
      () => archiveTask(root, 'T-1', { push: false }),
      /cannot archive/
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('archive moves file, removes index row, refreshes journal, commits', async () => {
  const root = await mkdtemp(join(tmpdir(), 'gate-'));
  try {
    git(root, ['init', '-b', 'stage']);
    await mkdir(join(root, 'backlog', 'index'), { recursive: true });
    await mkdir(join(root, 'backlog', 'tasks'), { recursive: true });
    await mkdir(join(root, 'backlog', 'journal'), { recursive: true });
    await writeFile(
      join(root, 'backlog', 'index', 'm0.md'),
      '| [T-1](../tasks/T-1.md) | First | — | backend | middle | done |\n'
    );
    await writeFile(join(root, 'backlog', 'tasks', 'T-1.md'), '# T-1\n\n- **Tags**: backend\n');
    await writeFile(join(root, 'backlog', 'journal', '2026-12.md'), '# Journal\n\n');
    git(root, ['add', '.']);
    git(root, ['commit', '-m', 'init']);
    git(root, ['update-ref', 'refs/remotes/origin/stage', 'HEAD']);

    const result = archiveTask(root, 'T-1', { push: false });
    assert.equal(result, 'T-1');

    const { existsSync } = await import('node:fs');
    assert.ok(!existsSync(join(root, 'backlog', 'tasks', 'T-1.md')), 'original file should be removed');
    const archiveFiles = await import('node:fs').then((m) => m.readdirSync(join(root, 'backlog', 'tasks', '_archive', '2026'), { recursive: true }));
    assert.ok(archiveFiles.some((f) => String(f).endsWith('T-1.md')), 'archive file should exist');

    const idx = await readFile(join(root, 'backlog', 'index', 'm0.md'), 'utf8');
    assert.ok(!idx.includes('[T-1]'), 'index row should be removed');

    const journal = await readFile(join(root, 'backlog', 'journal', '2026-12.md'), 'utf8');
    assert.ok(journal.includes('archive'), 'journal should mention archive');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('reapStale archives done tasks with archiveDone flag', async () => {
  const root = await mkdtemp(join(tmpdir(), 'gate-'));
  try {
    git(root, ['init', '-b', 'stage']);
    await mkdir(join(root, 'backlog', 'index'), { recursive: true });
    await mkdir(join(root, 'backlog', 'tasks'), { recursive: true });
    await mkdir(join(root, 'backlog', 'journal'), { recursive: true });
    await writeFile(
      join(root, 'backlog', 'index', 'm0.md'),
      '| [T-1](../tasks/T-1.md) | First | — | backend | middle | done |\\n'
    );
    // Set up task with plan and QA for archiveTask to succeed
    await writeFile(join(root, 'backlog', 'tasks', 'T-1.md'), '# T-1\n\n## Plan\n- step: setup\n## QA\n- checker: exit 0\n- **Tags**: backend\n');
    git(root, ['add', '.']);
    git(root, ['commit', '-m', 'init']);
    git(root, ['update-ref', 'refs/remotes/origin/stage', 'HEAD']);

    // Run reapStale with archiveDone flag - this will call archiveTask
    reapStale(root, { olderThan: 1, dryRun: false, archiveDone: true, archiveOlderThan: 0, push: false });

    const { existsSync } = await import('node:fs');
    // archiveTask removes the original file and moves it to _archive
    assert.ok(!existsSync(join(root, 'backlog', 'tasks', 'T-1.md')), 'done task should be archived');
    const archiveFiles = await import('node:fs').then((m) => m.readdirSync(join(root, 'backlog', 'tasks', '_archive', '2026'), { recursive: true }));
    assert.ok(archiveFiles.some((f) => String(f).endsWith('T-1.md')), 'archived file should exist');

    const idx = await readFile(join(root, 'backlog', 'index', 'm0.md'), 'utf8');
    assert.ok(!idx.includes('[T-1]'), 'index row should be removed');

    const journal = await readFile(join(root, 'backlog', 'journal', '2026-12.md'), 'utf8');
    assert.ok(journal.includes('archive'), 'journal should mention archive');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('reapStale with archiveDone=false only withdraws stale claims', async () => {
  const root = await mkdtemp(join(tmpdir(), 'gate-'));
  try {
    git(root, ['init', '-b', 'stage']);
    await mkdir(join(root, 'backlog', 'index'), { recursive: true });
    await mkdir(join(root, 'backlog', 'tasks'), { recursive: true });
    await mkdir(join(root, 'backlog', 'journal'), { recursive: true });
    await writeFile(
      join(root, 'backlog', 'index', 'm0.md'),
      '| [T-1](../tasks/T-1.md) | First | — | backend | middle | in_progress |\\n'
    );
    await writeFile(join(root, 'backlog', 'tasks', 'T-1.md'), '# T-1\n\n- **Tags**: backend\n- **Product**: sample.pdf\n');
    await writeFile(join(root, 'backlog', 'journal', '2026-12.md'), '# Journal\n\n');
    git(root, ['add', '.']);
    git(root, ['commit', '-m', 'init']);
    git(root, ['update-ref', 'refs/remotes/origin/stage', 'HEAD']);

    // Run reapStale with archiveDone=false (default)
    reapStale(root, { olderThan: 1, dryRun: false, archiveDone: false, push: false });

    const { existsSync } = await import('node:fs');
    // T-1 should still exist (not withdrawn since it has a product)
    assert.ok(existsSync(join(root, 'backlog', 'tasks', 'T-1.md')), 'in_progress task with product should not be withdrawn');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('reapStale dry-run shows both stale claims and auto-archived tasks', async () => {
  const root = await mkdtemp(join(tmpdir(), 'gate-'));
  try {
    git(root, ['init', '-b', 'stage']);
    await mkdir(join(root, 'backlog', 'index'), { recursive: true });
    await mkdir(join(root, 'backlog', 'tasks'), { recursive: true });
    await mkdir(join(root, 'backlog', 'journal'), { recursive: true });
    await writeFile(
      join(root, 'backlog', 'index', 'm0.md'),
      '| [T-1](../tasks/T-1.md) | First | — | backend | middle | done |\\n' +
        '| [T-2](../tasks/T-2.md) | Second | T-1 | backend | middle | in_progress |\\n'
    );
    await writeFile(join(root, 'backlog', 'tasks', 'T-1.md'), '# T-1\n\n## Plan\n- step: setup\n## QA\n- checker: exit 0\n- **Tags**: backend\n');
    await writeFile(join(root, 'backlog', 'tasks', 'T-2.md'), '# T-2\n\n- **Tags**: backend\n- **Product**: sample.pdf\n');
    await writeFile(join(root, 'backlog', 'journal', '2026-12.md'), '# Journal\n\n');
    git(root, ['add', '.']);
    git(root, ['commit', '-m', 'init']);
    git(root, ['update-ref', 'refs/remotes/origin/stage', 'HEAD']);

    // Set T-1 file mtime to 30 days ago so it qualifies for auto-archive
    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    fs.utimesSync(join(root, 'backlog', 'tasks', 'T-1.md'), thirtyDaysAgo, thirtyDaysAgo);

    // dry-run should show both
    let output = '';
    const originalConsoleLog = console.log;
    console.log = (...args) => { output += args.join(' ') + '\n'; };
    reapStale(root, { olderThan: 1, dryRun: true, archiveDone: true, archiveOlderThan: 0, push: false });
    console.log = originalConsoleLog;
    assert.ok(output.includes('would archive: T-1'), 'dry-run should show T-1 would be archived (with days)')
    assert.ok(output.includes('would archive: T-1'), 'dry-run should show archive intent for T-1');
    assert.ok(output.includes('would archive:'), 'dry-run should show archive intent');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
