import assert from 'node:assert/strict';
import test from 'node:test';
import { diagnose, parseRows, tagsFromTask } from './backlog-doctor.mjs';

const index = [
  '# M2',
  '### M2 test',
  '| [T-1](../tasks/T-1.md) | A | src | backend, frontend | middle | todo |',
  '| [T-2](../tasks/T-2.md) | B | src | backend | middle | done |',
].join('\n');

test('parses rows and tags', () => {
  const rows = parseRows(index);
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[0].tags, ['backend', 'frontend']);
  assert.deepEqual(tagsFromTask('- **Tags**: backend, high-risk'), ['backend', 'high-risk']);
});

test('structural errors fail and cross-seat tasks are warnings', () => {
  const result = diagnose({
    rows: parseRows(index),
    taskFiles: ['T-1', 'T-2'],
    taskText: () => '',
  });
  assert.deepEqual(result.errors, []);
  assert.match(result.warnings[0], /T-1 todo: cross-seat/);
});

test('missing files and duplicate ids are errors', () => {
  const result = diagnose({
    rows: [...parseRows(index), ...parseRows(index)],
    taskFiles: ['T-2', 'T-3'],
    taskText: () => '',
  });
  assert.ok(result.errors.some((error) => error.includes('duplicate id T-1')));
  assert.ok(result.errors.some((error) => error.includes('T-1.md')));
  assert.ok(result.errors.some((error) => error.includes('T-3.md has no index row')));
});

test('status and Done checkboxes drift is a warning', () => {
  const result = diagnose({
    rows: parseRows(index),
    taskFiles: ['T-1', 'T-2'],
    taskText: (slug) => (slug === 'T-2' ? '## Done\n\n- [ ] unfinished\n' : '## Done\n\n- [x] finished\n'),
  });
  assert.ok(result.warnings.some((warning) => warning.includes('T-2 done but its Done items are unchecked')));
});

test('todo and review rows without a claimable plan are flagged', () => {
  const planlessIndex = [
    '### M2 test',
    '| [T-3](../tasks/T-3.md) | A | src | backend | middle | todo |',
    '| [T-4](../tasks/T-4.md) | B | src | mobile | middle | review |',
    '| [T-5](../tasks/T-5.md) | C | src | backend | middle | todo |',
  ].join('\n');
  const texts = {
    'T-3': '# T-3\n',
    'T-4': '## Implementation plan\n\nPaths:\n- apps/mobile/src/a.tsx\n',
    'T-5':
      '## Implementation plan\n\nPaths:\n- apps/api/src/lock.mjs\n- apps/api/src/lock.test.mjs\n\n' +
      'Checks:\n- node --test apps/api/src/lock.test.mjs\n',
  };
  const result = diagnose({
    rows: parseRows(planlessIndex),
    taskFiles: ['T-3', 'T-4', 'T-5'],
    taskText: (slug) => texts[slug],
  });
  assert.ok(result.warnings.some((warning) => warning.includes('T-3 todo: no Implementation plan')));
  assert.ok(
    result.warnings.some((warning) =>
      warning.includes('T-4 review: Implementation plan has no check command')
    )
  );
  assert.ok(!result.warnings.some((warning) => warning.includes('T-5')));
  assert.deepEqual(result.stats.planless, { todo: 1, review: 1, claimable: 1 });
});

test('a planless todo row with a pending dependency is not counted as claimable', () => {
  const rows = [
    '### M2 test',
    '| [T-6](../tasks/T-6.md) | A | src | backend | middle | todo |',
    '| [T-7](../tasks/T-7.md) | B | src | backend | middle | review |',
  ].join('\n');
  const result = diagnose({
    rows: parseRows(rows),
    taskFiles: ['T-6', 'T-7'],
    taskText: (slug) => (slug === 'T-6' ? '- **Depends on**: T-7\n' : ''),
  });
  assert.equal(result.stats.planless.todo, 1);
  assert.equal(result.stats.planless.claimable, 0);
});
