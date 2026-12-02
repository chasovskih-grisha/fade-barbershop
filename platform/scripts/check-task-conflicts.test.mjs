import { detectConflicts } from './check-task-conflicts.mjs';

describe('detectConflicts', () => {
  it('returns no conflicts when tasks touch different files', () => {
    const rows = [
      { id: 'T-1', slug: 'task-a', status: 'in_progress' },
      { id: 'T-2', slug: 'task-b', status: 'in_progress' },
    ];
    const taskText = (slug) => {
      if (slug === 'task-a') return '### Implementation plan\n- `src/a.ts`\n';
      return '### Implementation plan\n- `src/b.ts`\n';
    };
    const result = detectConflicts(rows, taskText);
    expect(result).toHaveLength(0);
  });

  it('detects conflicts when tasks share owned paths', () => {
    const rows = [
      { id: 'T-1', slug: 'task-a', status: 'in_progress' },
      { id: 'T-2', slug: 'task-b', status: 'in_progress' },
    ];
    const taskText = (slug) => '### Implementation plan\n- `src/shared.ts`\n';
    const result = detectConflicts(rows, taskText);
    expect(result).toHaveLength(1);
    expect(result[0].paths).toContain('src/shared.ts');
  });

  it('ignores non-in_progress tasks', () => {
    const rows = [
      { id: 'T-1', slug: 'task-a', status: 'done' },
      { id: 'T-2', slug: 'task-b', status: 'in_progress' },
    ];
    const taskText = (slug) => '### Implementation plan\n- `src/shared.ts`\n';
    const result = detectConflicts(rows, taskText);
    expect(result).toHaveLength(0);
  });
});
