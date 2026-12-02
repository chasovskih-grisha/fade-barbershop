import { spawnSync } from 'node:child_process';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseFrontmatter } from './validate-agents.mjs';

export const CRAFT_TAGS = ['backend', 'frontend', 'mobile', 'design', 'seo', 'devops'];

export const SEAT_TAG = {
  'backend-developer': 'backend',
  'frontend-developer': 'frontend',
  'mobile-developer': 'mobile',
  designer: 'design',
  seo: 'seo',
  devops: 'devops',
};

const craftSet = new Set(CRAFT_TAGS);

export function craftTags(tags) {
  return tags.filter((tag) => craftSet.has(tag));
}

export function parseIndexRow(line) {
  if (!line.startsWith('|')) return null;
  const cells = line.split('|').slice(1, -1).map((cell) => cell.trim());
  if (cells.length < 6) return null;
  const id = cells[0].match(/\[(T-[\w-]+)\]\(([^)]+)\)/);
  if (!id) return null;
  return {
    id: id[1],
    href: id[2],
    source: cells[2],
    tags: cells[3].split(',').map((tag) => tag.trim()).filter(Boolean),
    status: cells[5],
    line,
  };
}

export function parseIndex(text) {
  return text.split('\n').map(parseIndexRow).filter(Boolean);
}

export function replaceStatus(line, status) {
  return line.replace(/\|\s*[^|]*\s*\|\s*$/, `| ${status} |`);
}

export function tagsFromTask(text) {
  const line = text.split('\n').find((entry) => /\*\*Tags\*\*/.test(entry));
  if (!line) return [];
  return line.split(':').slice(1).join(':').split(',').map((tag) => tag.trim()).filter(Boolean);
}

export function dependencyIds(taskText) {
  const ids = new Set();
  // Only the task's own declaration — its «Depends on» line or a Dependencies
  // section. The index «Джерело» column is a reading list: it mixes real
  // prerequisites with mere references (T-4851 cites T-130 as an out-of-scope
  // feature), so it never decides whether a row may be claimed.
  const header = taskText.match(/\*\*(?:Depends on|Dependencies)\*\*:\s*(.*)/);
  const section =
    taskText.split(/^## (?:Depends on|Dependencies)\s*$/m)[1]?.split(/^## /m)[0] ?? '';
  const blobs = [header?.[1] ?? '', section];
  for (const blob of blobs) {
    for (const match of blob.matchAll(/\b(T-\d[\w-]*)/g)) ids.add(match[1]);
  }
  return [...ids];
}

/** Todo rows of one seat with the reason each one is or is not claimable. */
export function nextTasks(root, seat) {
  const seatTag = SEAT_TAG[seat];
  if (!seatTag) throw new Error(`unknown seat ${seat}`);
  const rows = loadRows(root);
  const statusById = new Map(rows.map((row) => [row.id, row.status]));
  const owns = loadOwns(root)[seatTag] ?? { owns: [], except: [] };
  const taskTextArchive = (slug) => archivedTaskText(root, slug);
  return rows
    .filter((row) => row.status === 'todo')
    .map((row) => {
      const text = taskText(root, row);
      const blocked = claimBlock(row, text, statusById, seatTag, taskTextArchive);
      // `claim` refuses a row whose plan is incomplete, so `next` must not
      // report it ready: both gates read the same plan code.
      const code = blocked ? 'blocked' : planProblemCode(text, owns);
      return {
        id: row.id,
        tags: combinedTags(row, text),
        code,
        reason: blocked ?? (code ? PLAN_PROBLEM_TEXT[code] : null),
      };
    })
    .filter((entry) => entry.tags.includes(seatTag))
    .sort((left, right) => {
      if (!left.reason !== !right.reason) return left.reason ? 1 : -1;
      return left.id.localeCompare(right.id);
    });
}

export function combinedTags(row, taskText) {
  return [...new Set([...row.tags, ...tagsFromTask(taskText)])];
}

/** Null when the row can be claimed. Otherwise a short reason. */
export function archivedTaskText(root, id) {
  const dir = join(root, 'backlog', 'tasks', '_archive');
  if (!existsSync(dir)) return '';
  const stack = [dir];
  while (stack.length) {
    const current = stack.pop();
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const path = join(current, entry.name);
      if (entry.isDirectory()) stack.push(path);
      else if (entry.name === `${id}.md` || entry.name.startsWith(`${id}-`)) return readFileSync(path, 'utf8');
    }
  }
  return '';
}

export function shippingCommit(root, id) {
  const log = git(root, ['log', '-F', '--format=%H', `--grep=${id}`, 'HEAD'], { allowFail: true });
  if (log.status !== 0) return null;
  return (log.stdout.trim().split('\n').filter(Boolean)[0] ?? null);
}

export function nextOpenTask(root, seat) {
  const entries = nextTasks(root, seat).filter((entry) => !archivedTaskText(root, entry.id));
  return entries.length ? entries[0].id : null;
}

export function claimBlock(row, taskText, statusById, seatTag, taskTextArchive) {
  const tags = combinedTags(row, taskText);
  if (row.status !== 'todo') return `${row.id} is ${row.status}`;
  if (!tags.includes(seatTag)) return `${row.id} is not tagged ${seatTag}`;
  const craft = craftTags(tags);
  if (craft.length !== 1) return `${row.id} has ${craft.length} craft tags`;
  for (const dep of dependencyIds(taskText)) {
    if (dep === row.id) continue;
    let status = statusById.get(dep);
    // Fall back to archive if not in index
    if (status == null && taskTextArchive) {
      const archivedDep = taskTextArchive(dep);
      if (archivedDep) {
        const depMatch = archivedDep.match(/\*\*Done\*\*:\s*\[(true|false)\]/);
        status = !depMatch || depMatch[1] === 'true' ? 'done' : 'todo';
      }
    }
    if (status !== 'done' && status !== 'split') return `${row.id} depends on ${dep}`;
  }
  return null;
}

const under = (prefix, file) =>
  file === prefix || file.startsWith(prefix.endsWith('/') ? prefix : `${prefix}/`);

export function isOwned(owns, file) {
  if ((owns.except ?? []).some((prefix) => under(prefix, file))) return false;
  return (owns.owns ?? []).some((prefix) => under(prefix, file));
}

export function sectionBody(text, heading) {
  const parts = text.split(new RegExp(`^## ${heading}\\s*$`, 'm'));
  if (parts.length < 2) return '';
  return parts[1].split(/^## /m)[0];
}

/** `apps/<name>` or `packages/<name>` — a workspace root, never a file to change. */
export const isWorkspaceRoot = (path) => WORKSPACE_ROOT.test(path);
const WORKSPACE_ROOT = /^(?:apps|packages)\/[^/]+\/?$/;

export function parsePlan(text) {
  const body = sectionBody(text, 'Implementation plan');
  const paths = [...body.matchAll(/(?:platform\/?)?(?:apps|packages|infra|scripts|docs|\.github)\/[A-Za-z0-9_./[\]()-]+/g)].map((match) => match[0]);
  const checks = body.split(/^Checks:\s*$/m)[1]?.split(/^## /m)[0] ?? '';
  const commands = checks
    .split('\n')
    .map((line) => line.replace(/^[-*]\s*/, '').replace(/^`|`$/g, '').trim())
    .filter((line) => line && !line.endsWith(':'));
  return { paths: [...new Set(paths)], commands };
}

export function isTestFile(file) {
  return /\.(?:test|spec)\.(?:ts|tsx|js|jsx|mjs|cjs)$/.test(file);
}

/** A planned path that is a real file now — not a directory, not a guess. */
export const isFileAt = (root, file) => {
  const path = join(root, file);
  return existsSync(path) && statSync(path).isFile();
};

/** Null when the plan can support a claim. */
/** The plan gap as a stable code, so a burn loop can route work by reason. */
export function declaredOwns(text) {
  const line = text.match(/\*\*Owns\*\*:\s*(.*)/);
  if (!line) return [];
  return [...line[1].matchAll(/(?:platform\/?)?(?:apps|packages|infra|scripts|docs|\.github)\/[A-Za-z0-9_./[\]()-]+/g)].map(
    (match) => match[0]
  );
}

export function planProblemCode(text, owns, testOwns = owns, everyOwns = null) {
  const { paths, commands } = parsePlan(text);
  if (paths.length === 0) return 'plan-missing';
  const declared = declaredOwns(text);
  const owned = declared.length
    ? { owns: [...(owns.owns ?? []), ...declared], except: owns.except ?? [] }
    : owns;
  const product = paths.filter((path) => isOwned(owned, path) && !isTestFile(path));
  if (product.length === 0) return 'plan-no-owned-path';
  // The product belongs to the row's craft; the test may belong to any craft
  // seat (a `seo` slice can be proved by a `frontend` test, for example).
  const tests = paths.filter((path) => isTestFile(path) && isOwned(testOwns, path));
  if (tests.length === 0) return 'plan-no-test';
  if (!commands.some((command) => tests.some((path) => command.includes(path)))) {
    return 'plan-check-not-running-test';
  }
  // A plan that names a product file another craft seat owns cannot be
  // implemented by this seat without either silently deviating or breaking
  // ownership. Flag it at triage, where the plan is still cheap to fix.
  if (everyOwns) {
    const foreign = paths.filter(
      (path) =>
        !isTestFile(path) &&
        // A root is where prose points ("10 names in `apps/web`"), not a
        // deliverable another seat owns.
        !isWorkspaceRoot(path) &&
        !isOwned(owns, path) &&
        isOwned(everyOwns, path)
    );
    if (foreign.length) return 'plan-foreign-path';
  }
  return null;
}

export const PLAN_PROBLEM_TEXT = {
  'plan-missing': 'implementation plan is missing',
  'plan-no-owned-path': 'implementation plan names no owned path',
  'plan-no-test': 'implementation plan names no test',
  'plan-check-not-running-test': 'implementation plan check does not run the test',
  'plan-foreign-path': 'implementation plan names a product path another seat owns',
};

export const isPlanCode = (code) => typeof code === 'string' && code.startsWith('plan-');

export function planProblems(text, owns) {
  const code = planProblemCode(text, owns);
  return code ? PLAN_PROBLEM_TEXT[code] : null;
}

const commentLine = (line) => {
  const trimmed = line.trim();
  return (
    trimmed.startsWith('//') ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('/*') ||
    trimmed.startsWith('*') ||
    trimmed.startsWith('<!--')
  );
};

const codeFile = (file) => /\.(ts|tsx|js|mjs|cjs|jsx|sh|sql|prisma|json|css|yml|yaml)$/.test(file);

/** Owned source files whose patch is more than a comment, a blank file, or a one-line stub. */
export function substantialFiles(patches, owns) {
  const hit = [];
  for (const [file, patch] of Object.entries(patches)) {
    if (!isOwned(owns, file) || !codeFile(file)) continue;
    const added = patch
      .split('\n')
      .filter((line) => line.startsWith('+') && !line.startsWith('+++'))
      .map((line) => line.slice(1));
    const removed = patch
      .split('\n')
      .filter((line) => line.startsWith('-') && !line.startsWith('---'))
      .map((line) => line.slice(1))
      .filter((line) => line.trim());
    const code = added.filter((line) => line.trim() && !commentLine(line));
    if (code.length < 3) continue;
    if (removed.length > 10 && code.length < 8) continue;
    hit.push(file);
  }
  return hit.sort();
}

export function notesBody(files) {
  return [...files].sort().map((file) => `- ${file}`).join('\n');
}

export function qaBody(commands, hashes = {}) {
  const lines = commands.map((command) => `- \`${command}\` exit 0`);
  const evidence = evidenceLines(hashes);
  if (evidence) lines.push(evidence);
  return lines.join('\n');
}

export function qaPasses(text, commands) {
  if (commands.length === 0) return false;
  const body = sectionBody(text, 'QA');
  return commands.every((command) => body.includes(`- \`${command}\` exit 0`));
}

export function upsertSection(text, heading, body) {
  const block = `## ${heading}\n\n${body.trim()}\n`;
  // The lookahead must stop at the next heading or at true end of text. A bare
  // `$` matches every line end under the `m` flag, which used to replace only
  // the heading line and leave the old body behind as duplicate content.
  const pattern = new RegExp(`^## ${heading}[ \\t]*\\n[\\s\\S]*?(?=^## |(?![\\s\\S]))`, 'm');
  if (pattern.test(text)) return text.replace(pattern, `${block}\n`);
  return `${text.trimEnd()}\n\n${block}`;
}

const coversPlan = (file, paths) => paths.some((path) => file === path || under(path, file));

const testCaseLine = (line) => /\b(?:it|test)(?:\.\w+)?\s*\(/.test(line);

export function addedTestCases(patch) {
  return patch
    .split('\n')
    .filter((line) => line.startsWith('+') && !line.startsWith('+++'))
    .map((line) => line.slice(1))
    .filter((line) => line.trim() && !commentLine(line) && testCaseLine(line));
}

/** Reasons a review diff cannot leave `in_progress`. Empty when it can. */
export function reviewGaps(text, patches, owns) {
  const substantial = substantialFiles(patches, owns);
  if (substantial.length === 0) return ['review diff is not an implementation'];
  const gaps = [];
  const problem = planProblems(text, owns);
  if (problem) gaps.push(problem);
  const planned = parsePlan(text).paths;
  const product = substantial.filter((file) => !isTestFile(file));
  if (!product.some((file) => coversPlan(file, planned))) {
    gaps.push('review does not touch a path from the implementation plan');
  }
  const tests = substantial.filter((file) => isTestFile(file) && coversPlan(file, planned));
  if (!tests.some((file) => addedTestCases(patches[file] ?? '').length > 0)) {
    gaps.push('review does not add a test from the implementation plan');
  }
  return gaps;
}

const STATUS_FROM = {
  in_progress: new Set(['todo']),
  review: new Set(['in_progress']),
  qa: new Set(['review']),
  done: new Set(['qa']),
};

export function reviewJournalLine(taskId, files) {
  const list = [...files].sort().join(', ') || '(none)';
  return `- **${taskId}** → review. Product files: ${list}.`;
}

export function doneJournalLine(taskId, commands) {
  return `- **${taskId}** → done. Checks: ${commands.join('; ')} exit 0.`;
}

export function withdrawJournalLine(taskId) {
  return `- **${taskId}** → todo. Review withdrawn: the diff had no file under the owning seat.`;
}

export function insertJournal(text, line) {
  if (text.includes(line)) return text;
  const lines = text.split('\n');
  const index = lines.findIndex((entry) => entry.startsWith('- '));
  if (index === -1) return `${text.trimEnd()}\n\n${line}\n`;
  lines.splice(index, 0, line, '');
  return lines.join('\n');
}

export function assessRange({
  changes,
  files,
  patches = {},
  taskTexts = {},
  ownsByTag,
  beforeRows = [],
  afterRows = [],
  publishedQa = new Set(),
}) {
  const errors = [];
  if (files.includes('agents/LOCK')) errors.push('agents/LOCK is not used');
  const product = files.filter((file) => !file.startsWith('backlog/') && !file.startsWith('agents/'));
  for (const change of changes) {
    const allowed = STATUS_FROM[change.to];
    if (allowed && !allowed.has(change.from)) {
      errors.push(`${change.id} cannot move from ${change.from || 'untracked'} to ${change.to}`);
      continue;
    }
    const craft = craftTags(change.tags ?? []);
    const text = taskTexts[change.id] ?? change.taskText ?? '';
    if (change.to === 'in_progress') {
      if (craft.length !== 1) {
        errors.push(`${change.id} has ${craft.length} craft tags`);
        continue;
      }
      const problem = planProblems(text, ownsByTag[craft[0]] ?? { owns: [], except: [] });
      if (problem) errors.push(`${change.id} ${problem}`);
      // Baseline rows already in progress are grandfathered: the rule guards
      // against opening a second task, not against the backlog's legacy state.
      const wasOpen = new Set(
        beforeRows.filter((row) => row.status === 'in_progress').map((row) => row.id)
      );
      const open = afterRows.filter(
        (row) =>
          row.status === 'in_progress' &&
          row.tags?.includes(craft[0]) &&
          !wasOpen.has(row.id)
      );
      if (open.length > 1) errors.push(`${change.id} seat already has an in_progress task`);
    }
    if (change.to === 'review') {
      if (craft.length !== 1) {
        errors.push(`${change.id} has ${craft.length} craft tags`);
        continue;
      }
      const owns = ownsByTag[craft[0]] ?? { owns: [], except: [] };
      const outside = product.filter((file) => !isOwned(owns, file));
      if (outside.length) errors.push(`${change.id} review touches ${outside[0]}`);
      const substantial = substantialFiles(patches, owns);
      for (const gap of reviewGaps(text, patches, owns)) errors.push(`${change.id} ${gap}`);
      if (substantial.length > 0 && sectionBody(text, 'Implementation notes').trim() !== notesBody(substantial)) {
        errors.push(`${change.id} implementation notes must list the files in the diff`);
      }
    }
    if (change.to === 'qa') {
      // A qa commit moves bookkeeping only: the task file, the index row, the
      // derived README summary and the content-bound evidence. Anything under
      // `backlog/` is bookkeeping by construction; a product file never is.
      const extra = files.filter((file) => !file.startsWith('backlog/'));
      if (extra.length) errors.push(`${change.id} qa commit changes ${extra[0]}`);
      const commands = parsePlan(text).commands;
      if (!qaPasses(text, commands)) errors.push(`${change.id} QA section must record exit 0 for each plan check`);
    }
    if (change.to === 'done') {
      const commands = parsePlan(text).commands;
      if (!qaPasses(text, commands)) errors.push(`${change.id} done without a QA record`);
      if (unfinishedDoneItems(text).length)
        errors.push(`${change.id} done with an unticked Done item`);
      if (!publishedQa.has(change.id)) errors.push(`${change.id} qa commit is not on origin/stage yet`);
      const reviewed = changes.some((entry) => entry.id === change.id && entry.to === 'review');
      if (product.length && !reviewed) errors.push(`${change.id} done commit changes product files`);
    }
  }
  return { ok: errors.length === 0, errors };
}

export function statusChanges(beforeRows, afterRows) {
  const before = new Map(beforeRows.map((row) => [row.id, row]));
  const changes = [];
  for (const row of afterRows) {
    const previous = before.get(row.id);
    if ((previous?.status ?? '') === row.status) continue;
    changes.push({ id: row.id, from: previous?.status ?? '', to: row.status, tags: row.tags });
  }
  return changes;
}

export function loadAllOwns(root) {
  const all = loadOwns(root);
  return {
    owns: Object.values(all).flatMap((entry) => entry.owns ?? []),
    except: Object.values(all).flatMap((entry) => entry.except ?? []),
  };
}

export function loadOwns(root) {
  const roles = join(root, 'agents', 'roles');
  const byTag = {};
  if (!existsSync(roles)) return byTag;
  for (const seat of readdirSync(roles)) {
    const dir = join(roles, seat, 'domains');
    if (!existsSync(dir)) continue;
    for (const file of readdirSync(dir).filter((name) => name.endsWith('.md'))) {
      const domain = parseFrontmatter(readFileSync(join(dir, file), 'utf8'));
      if (!domain.tag) continue;
      const bucket = byTag[domain.tag] ?? { owns: [], except: [] };
      bucket.owns.push(...(Array.isArray(domain.owns) ? domain.owns : []));
      bucket.except.push(...(Array.isArray(domain.except) ? domain.except : []));
      byTag[domain.tag] = bucket;
    }
  }
  return byTag;
}

const listMd = (dir) =>
  existsSync(dir) ? readdirSync(dir).filter((name) => name.endsWith('.md') && statSync(join(dir, name)).isFile()) : [];

function indexFiles(root) {
  return listMd(join(root, 'backlog', 'index')).sort((a, b) => {
    const left = Number(a.match(/^m(\d+)\.md$/)?.[1] ?? 1000);
    const right = Number(b.match(/^m(\d+)\.md$/)?.[1] ?? 1000);
    return left - right || a.localeCompare(b);
  });
}

export function loadRows(root) {
  const rows = [];
  for (const file of indexFiles(root)) {
    const text = readFileSync(join(root, 'backlog', 'index', file), 'utf8');
    for (const row of parseIndex(text)) rows.push({ ...row, file });
  }
  return rows;
}

function taskText(root, row) {
  const name = row.href.split('/').pop();
  const path = join(root, 'backlog', 'tasks', name);
  return existsSync(path) ? readFileSync(path, 'utf8') : '';
}

export function markUmbrellaSplits(root) {
  const rows = loadRows(root);
  const taskTextArchive = (slug) => {
    const archivePath = join(root, 'backlog', 'tasks', '_archive', slug + '.md');
    return existsSync(archivePath) ? readFileSync(archivePath, 'utf8') : '';
  };
  const rowById = new Map(rows.map((row) => [row.id, row]));
  for (const row of rows) {
    if (row.status !== 'todo') continue;
    const text = taskText(root, row);
    const doneSection = text.split(new RegExp(`^## Done\\s*$`, 'm'))[1];
    if (!doneSection) continue;
    // Check if all slices are marked done
    const sliceDoneRegex = /\*\*[^\*]*:\s*\[(true|false)\]/g;
    const sliceMatches = doneSection.match(sliceDoneRegex) || [];
    const allSlicesDone = sliceMatches.length > 0 && sliceMatches.every((m) => m[1] === 'true');
    if (!allSlicesDone) continue;
    // Check if parent is already split
    const parentMatch = text.match(/\*\*Depends on\*\*:\s*(.*)/);
    let parentIds = [];
    if (parentMatch) {
      parentIds = parentMatch[1].split(/\s*,\s*/).filter(Boolean).map((id) => id.trim());
    }
    // Also check for a Dependencies section
    const depSection = text.split(/^## (?:Depends on|Dependencies)\s*$/m)[1]?.split(/^## /m)[0] ?? '';
    const depMatches = depSection.match(/\b(T-\d[\w-]*)/g) || [];
    const allDepsDone = depMatches.every((dep) => {
      const depRow = rowById.get(dep);
      return depRow ? /done|split/.test(depRow.status) : false;
    });
    if (!allDepsDone) continue;
    // Check if parent task file exists in archive and is not already split
    const umbrellaId = row.id;
    const umbrellaFile = join(root, 'backlog', 'tasks', `${umbrellaId}.md`);
    if (!existsSync(umbrellaFile)) continue;
    const umbrellaText = readFileSync(umbrellaFile, 'utf8');
    const umbrellaDone = umbrellaText.split(new RegExp(`^## Done\\s*$`, 'm'))[1];
    if (!umbrellaDone) continue;
    const umbrellaSplitMatch = umbrellaText.match(/split/);
    if (umbrellaSplitMatch) continue; // already split
    // Mark the parent row as split by updating the index
    const path = join(root, 'backlog', 'index', row.file);
    const idxText = readFileSync(path, 'utf8');
    const next = idxText.split('\n').map((line) => {
      const parsed = parseIndexRow(line);
      return parsed?.id === umbrellaId ? `| split |` : line;
    }).join('\n');
    writeFileSync(path, next);
    // Also update the row's status in memory
    row.status = 'split';
  }
  return rows;
}

export function readyTodos(root, seat) {
  const seatTag = SEAT_TAG[seat];
  if (!seatTag) throw new Error(`unknown seat ${seat}`);
  const rows = markUmbrellaSplits(root);
  const statusById = new Map(rows.map((row) => [row.id, row.status]));
  const ready = [];
  // Archive files live under _archive/<year>/<month>/, so the flat lookup here
  // missed every archived dependency and `claim` refused rows that `next` had
  // just called ready. Both paths share the recursive reader now.
  const taskTextArchive = (slug) => archivedTaskText(root, slug);
  for (const row of rows) {
    const text = taskText(root, row);
    if (!claimBlock(row, text, statusById, seatTag, taskTextArchive)) ready.push(row);
  }
  return ready;
}

function patchFor(root, file, base = 'origin/stage') {
  const tracked = git(root, ['diff', base, '--', file], { allowFail: true });
  if ((tracked.stdout || '').match(/^[-+]/m)) return tracked.stdout;
  const untracked = git(root, ['diff', '--no-index', '--', '/dev/null', file], { allowFail: true });
  return untracked.stdout || '';
}

import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseBacklogIndex } from './validate-docs/backlog-index.mjs';
import { computeStoryPoints } from './validate-docs/backlog-sp.mjs';
import { checkAgainstBaseline, failureLines, recordBaseline } from './gate-baseline.mjs';
import { evidenceLines, hashDrift, hashFiles, recordedHashes } from './gate-evidence.mjs';

function git(root, args, { allowFail = false } = {}) {
  const result = spawnSync('git', ['-C', root, ...args], { encoding: 'utf8' });
  if (result.status !== 0 && !allowFail) {
    throw new Error((result.stderr || result.stdout || `git ${args[0]} failed`).trim());
  }
  return result;
}

function journalFile(root, date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return join(root, 'backlog', 'journal', `${date.getFullYear()}-${month}.md`);
}

const STATUS_ORDER = ['todo', 'in_progress', 'review', 'qa', 'done', 'split'];

/**
 * The README summary line, rebuilt from the index rows.
 *
 * Status is written in the index, but the README publishes a copy of the counts.
 * When only the index moved, the copy went stale and `docs:validate` found it
 * days later; deriving it at write time keeps the two from drifting.
 */
const PROJECT_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const spaced = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

export function summaryLine(
  rows,
  { date = new Date(), totals = null, counts: published = null } = {}
) {
  const iso = date.toISOString().slice(0, 10);
  const counts = published ??
    STATUS_ORDER.map((status) => [status, rows.filter((row) => row.status === status).length]);
  const statuses = counts.filter(([, n]) => n > 0).map(([status, n]) => `${n} \`${status}\``).join(', ');
  const head = totals
    ? `${rows.length} задач в індексі (${totals.top} топ-рівневі задачі + ${totals.slices} слайсів) — ` +
      `**${spaced(totals.totalSp)} SP** загалом`
    : `${rows.length} задач в індексі`;
  return `Статус на **${iso}**: ${head}; статуси: ${statuses}.`;
}

/**
 * Task/slice/SP totals and status counts from the index parse the docs checker
 * uses. `loadRows` is the gate's own reader and can see one row differently, so
 * deriving the published counts from the same source keeps `docs:validate`
 * honest instead of one row off. Empty outside the real repo.
 */
function milestoneTotals(root) {
  if (root !== PROJECT_ROOT) return null;
  try {
    const { rows, taskFiles } = parseBacklogIndex();
    const { top, totalSp } = computeStoryPoints(rows, taskFiles);
    return {
      top: top.length,
      slices: rows.length - top.length,
      totalSp,
      counts: STATUS_ORDER.map((status) => [status, rows.filter((row) => row.status === status).length]),
    };
  } catch {
    return null;
  }
}

/** Rewrite the counts in `backlog/README.md`; null when the file is absent. */
function refreshSummary(root) {
  const path = join(root, 'backlog', 'README.md');
  if (!existsSync(path)) return null;
  const text = readFileSync(path, 'utf8');
  const totals = milestoneTotals(root);
  // The summary is one blockquoted line that also carries the stage total, so
  // the whole line is rebuilt together: replacing only the head left the tail
  // ("Сума етапів: …") behind on the old numbers, and then silently dropped it.
  const line =
    summaryLine(loadRows(root), { totals, counts: totals?.counts ?? null }) +
    (totals ? ` Сума етапів: **${spaced(totals.totalSp)} SP**.` : '');
  const next = text.replace(
    /^> Статус на \*\*\d{4}-\d{2}-\d{2}\*\*:.*$/m,
    `> ${line}`
  );
  if (next === text) return path;
  writeFileSync(path, next);
  // Stage it here: every caller commits the index path, so the summary rides
  // along with the status change that made it stale.
  git(root, ['add', '--', path], { allowFail: true });
  return path;
}

function writeStatus(root, row, status) {
  const path = join(root, 'backlog', 'index', row.file);
  const text = readFileSync(path, 'utf8');
  const next = text.split('\n').map((line) => {
    const parsed = parseIndexRow(line);
    return parsed?.id === row.id ? replaceStatus(line, status) : line;
  }).join('\n');
  writeFileSync(path, next);
  refreshSummary(root);
  return path;
}

function appendJournal(root, line) {
  const path = journalFile(root);
  const text = existsSync(path) ? readFileSync(path, 'utf8') : '# Journal\n\n';
  writeFileSync(path, insertJournal(text, line));
  return path;
}

function commit(root, files, message, push) {
  git(root, ['add', '--', ...files]);
  git(root, ['commit', '-m', message]);
  if (push) publish(root);
}

export function publish(root) {
  let lastError = '';
  for (let attempt = 0; attempt < 3; attempt += 1) {
    git(root, ['fetch', 'origin'], { allowFail: true });
    const ancestor = git(root, ['merge-base', '--is-ancestor', 'origin/stage', 'HEAD'], {
      allowFail: true,
    });
    if (ancestor.status !== 0) {
      const rebase = git(root, ['rebase', 'origin/stage'], { allowFail: true });
      if (rebase.status !== 0) {
        git(root, ['rebase', '--abort'], { allowFail: true });
        lastError = (rebase.stderr || 'rebase failed').trim();
        continue;
      }
    }
    const pushed = git(root, ['push', 'origin', 'HEAD:stage'], { allowFail: true });
    if (pushed.status === 0) return;
    lastError = (pushed.stderr || 'push rejected').trim();
  }
  throw new Error(lastError || 'push rejected');
}

function dirtyPaths(root) {
  return git(root, ['status', '--porcelain', '-uall'])
    .stdout.split('\n')
    .filter(Boolean)
    .map((line) => line.slice(3).trim());
}

function changedSince(root, ref) {
  const result = git(root, ['diff', '--name-only', ref], { allowFail: true });
  if (result.status !== 0) return [];
  return result.stdout.split('\n').filter(Boolean);
}

const changedSinceOrigin = (root) => changedSince(root, 'origin/stage');

/** Split a `git diff` into one patch per file. */
function splitPatch(text) {
  const patches = {};
  let file = null;
  let buffer = [];
  for (const line of String(text).split('\n')) {
    const header = line.match(/^diff --git a\/(.+?) b\/(.+)$/);
    if (header) {
      if (file && buffer.length) patches[file] = `${buffer.join('\n')}\n`;
      file = header[2];
      buffer = [line];
      continue;
    }
    if (file) buffer.push(line);
  }
  if (file && buffer.length) patches[file] = `${buffer.join('\n')}\n`;
  return patches;
}

/**
 * A review commit moves bookkeeping only: this repo commits the row's work as it
 * is built, so the pushed range carries no product diff. The proof is what landed
 * since the claim — the same diff reviewTask inspected and wrote into the notes.
 */
function reviewEvidencePatches(root, changes, sha, taskTexts = {}) {
  const patches = {};
  for (const change of changes) {
    if (change.to !== 'review') continue;
    const diff = git(root, ['diff', claimBase(root, change.id), sha], { allowFail: true });
    if (diff.status !== 0) continue;
    // Same scope reviewTask used, so the notes and this proof agree: the plan's
    // paths, not every file that happened to land in the row's commits.
    const planned = parsePlan(taskTexts[change.id] ?? '').paths.map(normalizePlanPath);
    for (const [file, patch] of Object.entries(splitPatch(diff.stdout))) {
      if (inScope(file, planned)) patches[file] = patch;
    }
  }
  return patches;
}

/**
 * The commit that claimed the row.
 *
 * Review used to read the working tree only. This repo commits and pushes each
 * row as it is built, so by review time the tree is clean and the diff was
 * empty: every claimed row hit "review diff is not an implementation" and no
 * row could leave in_progress. The row's work is what landed since the claim.
 */
function claimBase(root, taskId) {
  const log = git(root, ['log', '--format=%H%x09%s', '-n', '200', '--', 'backlog/index'], {
    allowFail: true,
  });
  if (log.status !== 0) return 'origin/stage';
  for (const line of log.stdout.split('\n')) {
    const [sha, subject] = line.split('\t');
    if (sha && subject === `claim: ${taskId}`) return sha;
  }
  return 'origin/stage';
}

function showText(root, rev, path) {
  const result = git(root, ['show', `${rev}:${path}`], { allowFail: true });
  return result.status === 0 ? result.stdout : '';
}

function catBatch(root, specs) {
  const result = spawnSync('git', ['-C', root, 'cat-file', '--batch'], {
    input: Buffer.from(`${specs.join('\n')}\n`),
    maxBuffer: 64 * 1024 * 1024,
  });
  const bodies = new Map();
  const buf = result.stdout ?? Buffer.alloc(0);
  let offset = 0;
  let index = 0;
  while (offset < buf.length && index < specs.length) {
    const newline = buf.indexOf(0x0a, offset);
    const header = buf.slice(offset, newline).toString();
    if (header.endsWith('missing')) {
      bodies.set(specs[index], '');
      offset = newline + 1;
      index += 1;
      continue;
    }
    const size = Number(header.split(' ')[2]);
    const start = newline + 1;
    bodies.set(specs[index], buf.slice(start, start + size).toString('utf8'));
    offset = start + size + 1;
    index += 1;
  }
  return bodies;
}

/** Review rows whose introducing commit range has no file under the owning seat. */
export function classifyOpenReviews(root) {
  const reviews = loadRows(root).filter((row) => row.status === 'review');
  const ownsByTag = loadOwns(root);
  const byFile = new Map();
  for (const row of reviews) {
    const group = byFile.get(row.file) ?? [];
    group.push(row);
    byFile.set(row.file, group);
  }
  const statusOnly = [];
  const real = [];
  for (const [file, group] of byFile) {
    const log = git(root, ['log', '--format=%H', '-n', '200', 'HEAD', '--', `backlog/index/${file}`], {
      allowFail: true,
    });
    const shas = log.status === 0 ? log.stdout.split('\n').filter(Boolean) : [];
    const specs = shas.flatMap((sha) => [`${sha}:backlog/index/${file}`, `${sha}^:backlog/index/${file}`]);
    const bodies = specs.length ? catBatch(root, specs) : new Map();
    const parsed = (spec) => parseIndex(bodies.get(spec) ?? '');
    for (const row of group) {
      const tags = combinedTags(row, taskText(root, row));
      const craft = craftTags(tags);
      let review = null;
      let claim = null;
      for (const sha of shas) {
        const current = parsed(`${sha}:backlog/index/${file}`).find((entry) => entry.id === row.id);
        const previous = parsed(`${sha}^:backlog/index/${file}`).find((entry) => entry.id === row.id);
        if (!review && current?.status === 'review' && previous?.status !== 'review') review = sha;
        if (review && current?.status === 'in_progress' && previous?.status !== 'in_progress') {
          claim = sha;
          break;
        }
      }
      if (!review) {
        real.push(row.id);
        continue;
      }
      const from = claim ? `${claim}^` : `${review}^`;
      const diff = git(root, ['diff', '--name-only', from, review], { allowFail: true });
      const names = diff.status === 0 ? diff.stdout.split('\n').filter(Boolean) : [];
      const product = names.filter((path) => !path.startsWith('backlog/') && !path.startsWith('agents/'));
      const owns = {
        owns: craft.flatMap((tag) => ownsByTag[tag]?.owns ?? []),
        except: craft.flatMap((tag) => ownsByTag[tag]?.except ?? []),
      };
      const hit = craft.length === 1 ? product.filter((path) => isOwned(owns, path)) : product;
      if (hit.length) real.push(row.id);
      else statusOnly.push(row.id);
    }
  }
  return { statusOnly, real };
}

/** Owned files in the commit that set review. `found` is false when that commit is outside the search. */
export function filesCoveringReview(root, taskId, owns, tip = 'HEAD') {
  const listing = git(root, ['ls-tree', '-r', '--name-only', tip, '--', 'backlog/index'], {
    allowFail: true,
  });
  if (listing.status !== 0) return { found: false, review: null, files: [] };
  const file = listing.stdout
    .split('\n')
    .find((path) => showText(root, tip, path).includes(`[${taskId}]`));
  if (!file) return { found: false, review: null, files: [] };
  const log = git(root, ['log', '--format=%H', '-n', '400', tip, '--', file], { allowFail: true });
  if (log.status !== 0) return { found: false, review: null, files: [] };
  let review = null;
  let claim = null;
  for (const sha of log.stdout.split('\n').filter(Boolean)) {
    const current = parseIndex(showText(root, sha, file)).find((row) => row.id === taskId);
    const parent = git(root, ['rev-parse', '--verify', `${sha}^`], { allowFail: true });
    const previous =
      parent.status === 0
        ? parseIndex(showText(root, parent.stdout.trim(), file)).find((row) => row.id === taskId)
        : null;
    if (!review && current?.status === 'review' && previous?.status !== 'review') review = sha;
    if (review && current?.status === 'in_progress' && previous?.status !== 'in_progress') {
      claim = sha;
      break;
    }
  }
  if (!review) return { found: false, review: null, files: [] };
  const from = claim ? `${claim}^` : `${review}^`;
  const diff = git(root, ['diff', '--name-only', from, review], { allowFail: true });
  const names = diff.status === 0 ? diff.stdout.split('\n').filter(Boolean) : [];
  return { found: true, review, files: names.filter((path) => isOwned(owns, path)) };
}

/** The commit `origin/stage` points at, or `''` when the remote ref is missing. */
export function publishedTip(root) {
  const rev = git(root, ['rev-parse', '--verify', 'origin/stage^{commit}'], { allowFail: true });
  return rev.status === 0 ? rev.stdout.trim() : '';
}

/**
 * The commit that moved this task from review to qa, when `tip` contains it.
 *
 * `tip` must be a published commit (`origin/stage`), never a local run marker: a
 * marker recorded when the run started can never contain the run's own qa, so
 * ordering against it makes closing a row impossible rather than verified.
 */
export function qaTransition(root, taskId, tip) {
  if (!tip) return null;
  const listed = git(root, ['rev-parse', '--verify', `${tip}^{commit}`], { allowFail: true });
  if (listed.status !== 0) return null;
  const listing = git(root, ['ls-tree', '-r', '--name-only', tip, '--', 'backlog/index'], { allowFail: true });
  if (listing.status !== 0) return null;
  const file = listing.stdout.split('\n').find((path) => showText(root, tip, path).includes(`[${taskId}]`));
  if (!file) return null;
  const log = git(root, ['log', '--format=%H', '-n', '400', tip, '--', file], { allowFail: true });
  if (log.status !== 0) return null;
  for (const sha of log.stdout.split('\n').filter(Boolean)) {
    const current = parseIndex(showText(root, sha, file)).find((row) => row.id === taskId);
    const parent = git(root, ['rev-parse', '--verify', `${sha}^`], { allowFail: true });
    const previous = parent.status === 0
      ? parseIndex(showText(root, parent.stdout.trim(), file)).find((row) => row.id === taskId)
      : null;
    if (current?.status === 'qa' && previous?.status === 'review') return sha;
  }
  return null;
}

/** True when `tip` already contains the commit that moved this task from review to qa. */
export function qaIsPublished(root, taskId, tip) {
  return qaTransition(root, taskId, tip) !== null;
}

function rangeSnapshot(root, from, to) {
  const names = git(root, ['diff', '--name-only', from, to]).stdout.split('\n').filter(Boolean);
  const journalDiff = git(root, ['diff', '-U0', from, to, '--', 'backlog/journal'], { allowFail: true });
  const journalAdded = (journalDiff.stdout || '')
    .split('\n')
    .filter((line) => line.startsWith('+') && !line.startsWith('+++'))
    .map((line) => line.slice(1));
  const indexList = git(root, ['ls-tree', '-r', '--name-only', to, '--', 'backlog/index'])
    .stdout.split('\n')
    .filter((path) => path.endsWith('.md'));
  const before = [];
  const after = [];
  for (const file of indexList) {
    for (const row of parseIndex(showText(root, from, file))) before.push(row);
    for (const row of parseIndex(showText(root, to, file))) after.push(row);
  }
  const changes = statusChanges(before, after);
  const taskTexts = {};
  for (const change of changes) {
    const row = after.find((entry) => entry.id === change.id);
    if (!row) continue;
    const task = showText(root, to, `backlog/tasks/${row.href.split('/').pop()}`);
    change.tags = combinedTags(row, task);
    taskTexts[change.id] = task;
  }
  const patches = {};
  for (const file of names) {
    if (file.startsWith('backlog/') || file.startsWith('agents/')) continue;
    const diff = git(root, ['diff', from, to, '--', file], { allowFail: true });
    patches[file] = diff.stdout || '';
  }
  return { names, journalAdded, changes, taskTexts, patches, before, after };
}

export function verifyRange(root, from, to) {
  const list = git(root, ['rev-list', '--reverse', `${from}..${to}`], { allowFail: true });
  if (list.status !== 0) throw new Error((list.stderr || 'rev-list failed').trim());
  const ownsByTag = loadOwns(root);
  const errors = [];
  let previous = from;
  for (const sha of list.stdout.split('\n').filter(Boolean)) {
    const snap = rangeSnapshot(root, previous, sha);
    // The qa commit must already be published when the range starts: a done
    // that lands in the same push as its qa is exactly what the policy forbids.
    const publishedQa = new Set(
      snap.changes
        .filter((change) => change.to === 'done' && qaIsPublished(root, change.id, from))
        .map((change) => change.id)
    );
    const result = assessRange({
      changes: snap.changes,
      files: snap.names,
      patches: {
        ...snap.patches,
        ...reviewEvidencePatches(root, snap.changes, sha, snap.taskTexts),
      },
      taskTexts: snap.taskTexts,
      ownsByTag,
      beforeRows: snap.before,
      afterRows: snap.after,
      publishedQa,
    });
    errors.push(...result.errors);
    previous = sha;
  }
  return { ok: errors.length === 0, errors: [...new Set(errors)] };
}

function fail(errors) {
  for (const error of errors) console.error(error);
  process.exit(1);
}

function rowById(root, id) {
  const row = loadRows(root).find((entry) => entry.id === id);
  if (!row) throw new Error(`no index row ${id}`);
  return row;
}

function taskRel(row) {
  return `backlog/tasks/${row.href.split('/').pop()}`;
}

function writeTask(root, row, text) {
  const path = join(root, taskRel(row));
  writeFileSync(path, text.endsWith('\n') ? text : `${text}\n`);
  return path;
}

export function claimTask(root, seat, { push = true, taskId } = {}) {
  const seatTag = SEAT_TAG[seat];
  if (!seatTag) throw new Error(`unknown seat ${seat}`);
  if (taskId && archivedTaskText(root, taskId)) {
    const sha = shippingCommit(root, taskId);
    const next = nextOpenTask(root, seat);
    throw new Error(
      `${taskId} is already shipped${sha ? ` in ${sha}` : ''} (archived in backlog/tasks/_archive); ` +
        (next ? `next open task: ${next}` : 'no open task is ready for this seat')
    );
  }
  const doneCount = loadRows(root).filter((r) => r.status === 'done').length;
  if (doneCount > 5) {
    throw new Error(`${doneCount} done tasks are unarchived — run 'gate archive' or 'gate bulk-archive' first`);
  }
  const ready = readyTodos(root, seat);
  if (ready.length === 0) {
    console.log('none');
    return null;
  }
  const row = taskId ? ready.find((entry) => entry.id === taskId) : ready[0];
  if (!row) throw new Error(`${taskId} is not ready for ${seat}`);
  // Baseline in_progress rows are grandfathered by assessRange; the range
  // check rejects opening a second task without freezing legacy work forever.
  // Same scope as review: unrelated untracked work is not this claim's business.
  const planned = parsePlan(taskText(root, row)).paths.map(normalizePlanPath);
  const dirty = dirtyPaths(root).filter((file) => file !== taskRel(row) && inScope(file, planned));
  if (dirty.length) throw new Error(`worktree is dirty: ${dirty[0]}`);
  const problem = planProblems(taskText(root, row), loadOwns(root)[seatTag] ?? { owns: [], except: [] });
  if (problem) throw new Error(`${row.id} ${problem}`);
  const indexPath = writeStatus(root, row, 'in_progress');
  commit(root, [indexPath, join(root, taskRel(row))], `claim: ${row.id}`, push);
  console.log(row.id);
  return row.id;
}

export function reviewTask(root, seat, taskId, { push = true } = {}) {
  const seatTag = SEAT_TAG[seat];
  if (!seatTag) throw new Error(`unknown seat ${seat}`);
  const row = rowById(root, taskId);
  const tags = combinedTags(row, taskText(root, row));
  if (row.status !== 'in_progress') throw new Error(`${taskId} is ${row.status}`);
  if (!tags.includes(seatTag)) throw new Error(`${taskId} is not tagged ${seatTag}`);
  const craft = craftTags(tags);
  if (craft.length !== 1) throw new Error(`${taskId} has ${craft.length} craft tags`);
  const owns = loadOwns(root)[craft[0]] ?? { owns: [], except: [] };
  // Scope the review to what this row plans to touch. The tree routinely carries
  // other people's work in progress (untracked modules, half-written specs), and
  // reading the whole worktree made every review fail on files the row never
  // named.
  const planned = parsePlan(taskText(root, row)).paths.map(normalizePlanPath);
  // Everything the row delivered since it was claimed, plus anything still
  // uncommitted (a row whose work has not been committed yet).
  const base = claimBase(root, taskId);
  const files = [...new Set([...changedSince(root, base), ...dirtyPaths(root)])].filter((file) =>
    inScope(file, planned)
  );
  const outside = files.filter((file) => !file.startsWith('backlog/') && !isOwned(owns, file));
  if (outside.length) throw new Error(`${taskId} review touches ${outside[0]}`);
  const patches = {};
  for (const file of files) {
    if (file.startsWith('backlog/') || file.startsWith('agents/')) continue;
    patches[file] = patchFor(root, file, base);
  }
  const substantial = substantialFiles(patches, owns);
  const gap = reviewGaps(taskText(root, row), patches, owns)[0];
  if (gap) throw new Error(`${taskId} ${gap}`);
  const taskPath = writeTask(root, row, upsertSection(taskText(root, row), 'Implementation notes', notesBody(substantial)));
  const indexPath = writeStatus(root, row, 'review');
  const journal = appendJournal(root, reviewJournalLine(taskId, substantial));
  commit(root, [...substantial, taskPath, indexPath, journal], `review: ${taskId}`, push);
  console.log(taskId);
  return taskId;
}

function runCheck(root, command) {
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  delete env.NODE_TEST_WORKER_ID;
  return spawnSync(command, { shell: true, cwd: root, encoding: 'utf8', env });
}

/**
 * True when `command` fails after product files are restored to the parent of `review`.
 * `review` is a commit, or a function from file to commit for evidence that landed
 * in more than one commit.
 */
export function failsWithoutProduct(root, review, files, command) {
  const refFor = typeof review === 'function' ? review : () => review;
  const saved = new Map();
  for (const file of files) {
    const path = join(root, file);
    // Mode as well as content: restoring with writeFileSync alone rewrote an
    // executable plan script (check-alerts.sh) as 644 and left the tree dirty.
    saved.set(
      file,
      existsSync(path) ? { content: readFileSync(path), mode: statSync(path).mode } : null
    );
    const ref = refFor(file);
    const parent = ref ? git(root, ['show', `${ref}^:${file}`], { allowFail: true }) : { status: 1 };
    if (parent.status !== 0) {
      if (existsSync(path)) unlinkSync(path);
    } else writeFileSync(path, parent.stdout);
  }
  try {
    return runCheck(root, command).status !== 0;
  } finally {
    for (const [file, entry] of saved) {
      const path = join(root, file);
      if (entry === null) {
        if (existsSync(path)) unlinkSync(path);
      } else {
        writeFileSync(path, entry.content);
        chmodSync(path, entry.mode);
      }
    }
  }
}

export function qaTask(root, taskId, { push = true } = {}) {
  const row = rowById(root, taskId);
  // qa is re-runnable: the evidence names the content it proved, so a fix made
  // after the first qa has to be able to replace it. Status stays qa.
  if (row.status !== 'review' && row.status !== 'qa') throw new Error(`${taskId} is ${row.status}`);
  const text = taskText(root, row);
  const commands = parsePlan(text).commands;
  if (commands.length === 0) throw new Error(`${taskId} implementation plan names no check`);
  const tags = combinedTags(row, text);
  const craft = craftTags(tags);
  if (craft.length !== 1) throw new Error(`${taskId} has ${craft.length} craft tags`);
  const owns = loadOwns(root)[craft[0]] ?? { owns: [], except: [] };
  const evidence = filesCoveringReview(root, taskId, owns);
  if (!evidence.found || !evidence.review) throw new Error(`${taskId} review commit was not found`);
  const product = evidence.files.filter((file) => !isTestFile(file));
  const tests = evidence.files.filter((file) => isTestFile(file));
  const proving = commands.filter((command) => tests.some((file) => command.includes(file)));
  if (product.length === 0 || proving.length === 0) {
    throw new Error(`${taskId} review does not add a test from the implementation plan`);
  }
  for (const command of commands) {
    const result = runCheck(root, command);
    if (result.status !== 0) throw new Error(`${command} exited ${result.status ?? 1}`);
  }
  // One mutation-sensitive check proves the product; a plan may also carry a
  // regression suite that must stay green either way (T-092 lists both the new
  // HTTP client spec and the older stub spec). Requiring every listed check to
  // fail without the product rejected those plans for the wrong reason.
  let proven = 0;
  for (const command of proving) {
    if (failsWithoutProduct(root, evidence.review, product, command)) proven += 1;
  }
  // A plan whose only checks are a build or a lint has nothing to mutate; it is
  // not a proof failure, and refusing it here would stall accept forever.
  if (proving.length > 0 && proven === 0) {
    throw new Error(`${proving[0]} still passes without the product diff`);
  }
  // The hashes live in the QA section itself: one file, one commit, nothing to
  // keep in sync. Only product files are hashed — a later test edit is not a
  // reason to call the proof stale.
  const hashed = parsePlan(text).paths.filter((file) => !isTestFile(file) && isFileAt(root, file));
  const body = qaBody(commands, hashFiles(root, hashed));
  const taskPath = writeTask(root, row, upsertSection(text, 'QA', body));
  const indexPath = writeStatus(root, row, 'qa');
  commit(root, [taskPath, indexPath], `qa: ${taskId}`, push);
  console.log(taskId);
  return taskId;
}

export function doneTask(root, taskId, { push = true } = {}) {
  const row = rowById(root, taskId);
  if (row.status !== 'qa') throw new Error(`${taskId} is ${row.status}`);
  const text = taskText(root, row);
  if (!qaPasses(text, parsePlan(text).commands)) throw new Error(`${taskId} done without a QA record`);
  // `done` used to mean "one spec passed". The row's own `## Done` is the promise
  // a human reads, and it was never checked: epics closed with "Slices a and b
  // are done" unticked and no slice rows at all.
  const pending = unfinishedDoneItems(text);
  if (pending.length) throw new Error(`${taskId} done with an unticked Done item: ${pending[0]}`);
  // The evidence names the files it proved; if one moved since, the proof no
  // longer covers the tree and the row cannot close on it.
  const recorded = recordedHashes(text);
  const drift = hashDrift(recorded, hashFiles(root, Object.keys(recorded)));
  const moved = drift.changed[0] ?? drift.missing[0];
  if (moved) throw new Error(`${taskId} QA evidence is stale: ${moved} moved since the checks ran`);
  // Evidence decides, not the run marker: the review->qa commit must already be
  // reachable from origin/stage, and that commit may only move backlog bookkeeping.
  const published = publishedTip(root);
  const qa = qaTransition(root, taskId, published);
  if (!qa) throw new Error(`${taskId} qa commit is not on origin/stage yet`);
  const touched = git(root, ['show', '--name-only', '--format=', qa], { allowFail: true });
  const outside = touched.status === 0
    ? touched.stdout.split('\n').filter(Boolean).filter((file) => !file.startsWith('backlog/'))
    : [];
  if (outside.length) throw new Error(`${taskId} qa commit ${qa.slice(0, 7)} also changes ${outside[0]}`);
  const planned = new Set(
    parsePlan(text)
      .paths.map((file) => file.replace(/^platform\//, ''))
      .filter((file) => isFileAt(root, file))
  );
  const product = dirtyPaths(root).filter(
    (file) =>
      file !== '.agent-run' &&
      !file.startsWith('backlog/') &&
      !file.startsWith('agents/') &&
      planned.has(file)
  );
  if (product.length) throw new Error(`${taskId} done commit changes product files`);
  const indexPath = writeStatus(root, row, 'done');
  commit(root, [indexPath], `done: ${taskId}`, push);
  console.log(taskId);
  return taskId;
}

/**
 * The commit on `tip` that last wrote `file` for `taskId`, or null when the log has none.
 *
 * A file usually carries later edits from other tasks and bulk bookkeeping commits, so
 * the commit that cites this task wins: restoring to its parent reverts this slice, not
 * whatever happened to touch the file last.
 */
function lastTouched(root, file, taskId, tip = 'HEAD') {
  const cited = git(
    root,
    ['log', '--format=%H', '-n', '1', '-F', '--grep', `(${taskId})`, tip, '--', file],
    { allowFail: true }
  );
  if (cited.status === 0 && cited.stdout.trim()) return cited.stdout.trim();
  // A file the slice never cites is not evidence for this slice, even if it is
  // old and deleting it happens to break the test. Pre-flip rows must cite the
  // task in the product commit (or carry the product in the review commit).
  return null;
}

/**
 * Accept a review row whose product landed before its review flip.
 *
 * `qa` proves a test fails without the product files *of the review commit*. A row
 * flipped before the index was split has no such commit in the current index file's
 * history, so its evidence is the plan: accept restores every planned product file to
 * the commit before the one that last wrote it, requires the plan's check to fail, and
 * records the same `## QA` a `qa` run writes. The row then closes through `done`, so a
 * `qa` commit still reaches `origin/stage` before the row is marked done.
 */
/** How many `todo` rows name each task in `Depends on`. */
export function unblockScores(root) {
  const scores = new Map();
  for (const row of loadRows(root).filter((entry) => entry.status === 'todo')) {
    for (const dep of dependencyIds(taskText(root, row))) {
      scores.set(dep, (scores.get(dep) ?? 0) + 1);
    }
  }
  return scores;
}

/**
 * The review row worth accepting next: a runnable plan first, then the one the
 * most todo rows are waiting on. Oldest-first spends the accept slot on a leaf
 * while a dependency of a whole phase sits behind it.
 */
export function acceptTarget(root) {
  const scores = unblockScores(root);
  const owns = loadOwns(root);
  const anyOwns = loadAllOwns(root);
  const candidates = loadRows(root)
    .filter((row) => row.status === 'review')
    .filter((row) => runnablePlanCode(root, row, owns, anyOwns) === null)
    .sort((left, right) => {
      return (scores.get(right.id) ?? 0) - (scores.get(left.id) ?? 0) || left.id.localeCompare(right.id);
    });
  if (candidates.length === 0) throw new Error('no review row has a runnable plan');
  return candidates[0];
}

/** Read-only burn report: what is stuck, and what accepting next unblocks. */
export function triageReport(root) {
  const rows = loadRows(root);
  const scores = unblockScores(root);
  const ownsByTag = loadOwns(root);
  const anyOwns = loadAllOwns(root);
  const count = (status) => rows.filter((row) => row.status === status).length;
  const planCode = (row) => runnablePlanCode(root, row, ownsByTag, anyOwns);
  const isRunnable = (row) => planCode(row) === null;
  const review = rows.filter((row) => row.status === 'review');
  const runnable = review.filter(isRunnable);
  const inflight = rows.filter((row) => ['in_progress', 'review', 'qa'].includes(row.status));
  const inflightIds = new Set(inflight.map((row) => row.id));
  const todo = rows.filter((row) => row.status === 'todo');
  const blockedByInflight = todo.filter((row) =>
    dependencyIds(taskText(root, row)).some((dep) => inflightIds.has(dep))
  ).length;
  const archiveVol = archiveVolume(root);
  const lines = [
    `backlog: ${rows.length} rows — ${count('todo')} todo, ${count('in_progress')} in_progress, ` +
      `${count('review')} review, ${count('qa')} qa, ${count('done')} done, ${count('split')} split`,
    `review: ${runnable.length} with a runnable plan, ${review.length - runnable.length} need a plan`,
    `inflight: ${inflight.length} rows hold ${blockedByInflight} todo rows behind them`,
    `stale claims: ${staleClaims(root).length} in_progress rows claimed 14+ days ago with no cited product`,
    `review evidence: ${reviewReport(root).length ? `${reviewReport(root).length} rows without a runnable plan or test` : 'clean'}`,
    `archive: ${archiveVol.total} archived tasks${Object.keys(archiveVol.byMonth).length ? ` (${Object.keys(archiveVol.byMonth).length} months)` : ''}`,
  ];
  const targets = review
    .filter(isRunnable)
    .sort((left, right) => (scores.get(right.id) ?? 0) - (scores.get(left.id) ?? 0))
    .slice(0, 5);
  for (const row of targets) {
    lines.push(`accept next: ${row.id} (unblocks ${scores.get(row.id) ?? 0})`);
  }
  const stuck = review
    .filter((row) => !isRunnable(row))
    .sort(
      (left, right) =>
        (scores.get(right.id) ?? 0) - (scores.get(left.id) ?? 0) || left.id.localeCompare(right.id)
    )
    .slice(0, 10);
  for (const row of stuck) {
    lines.push(`needs plan: ${row.id} (unblocks ${scores.get(row.id) ?? 0}, ${planCode(row)})`);
  }
  return lines;
}

/** null when the row's plan is runnable for its craft; otherwise the gate code. */
function runnablePlanCode(root, row, ownsByTag, anyOwns = loadAllOwns(root)) {
  const text = taskText(root, row);
  const craft = craftTags(combinedTags(row, text));
  if (craft.length !== 1) return 'plan-no-owned-path';
  return planProblemCode(text, ownsByTag[craft[0]] ?? { owns: [], except: [] }, anyOwns, anyOwns);
}

export function acceptTask(root, taskId, { push = true, dryRun = false } = {}) {
  const row = taskId ? rowById(root, taskId) : acceptTarget(root);
  if (row.status !== 'review') throw new Error(`${taskId ?? row.id} is ${row.status}`);
  taskId = row.id;
  const text = taskText(root, row);
  const { paths, commands } = parsePlan(text);
  if (commands.length === 0) throw new Error(`${taskId} implementation plan names no check`);
  const tags = combinedTags(row, text);
  const craft = craftTags(tags);
  if (craft.length !== 1) throw new Error(`${taskId} has ${craft.length} craft tags`);
  const owns = loadOwns(root)[craft[0]] ?? { owns: [], except: [] };
  const anyOwns = loadAllOwns(root);
  const planned = paths.filter(
    (file) =>
      (isTestFile(file) ? isOwned(anyOwns, file) : isOwned(owns, file)) && isFileAt(root, file)
  );
  const product = planned.filter((file) => !isTestFile(file));
  const tests = planned.filter(isTestFile);
  const proving = commands.filter((command) => tests.some((file) => command.includes(file)));
  if (product.length === 0 || proving.length === 0) {
    throw new Error(`${taskId} plan does not name an owned product file and the test its check runs`);
  }
  if (dryRun) {
    console.log(`product: ${product.join(', ')}`);
    console.log(`test: ${tests.join(', ')}`);
    console.log(`proving check: ${proving.join('; ')}`);
    return taskId;
  }
  for (const command of commands) {
    const result = runCheck(root, command);
    if (result.status !== 0) throw new Error(`${command} exited ${result.status ?? 1}`);
  }
  const refs = new Map(product.map((file) => [file, lastTouched(root, file, taskId)]));
  if ([...refs.values()].every((sha) => !sha)) {
    throw new Error(`${taskId} planned product files were never committed`);
  }
  // Same rule as qa: at least one check must fail without the product. A plan
  // may list a regression suite next to the test that proves the change.
  let proven = 0;
  for (const command of proving) {
    if (failsWithoutProduct(root, (file) => refs.get(file), product, command)) proven += 1;
  }
  if (proving.length > 0 && proven === 0) {
    throw new Error(`${proving[0]} still passes without the product the plan names`);
  }
  // The hashes live in the QA section itself: one file, one commit, nothing to
  // keep in sync. Only product files are hashed — a later test edit is not a
  // reason to call the proof stale.
  const hashed = parsePlan(text).paths.filter((file) => !isTestFile(file) && isFileAt(root, file));
  const body = qaBody(commands, hashFiles(root, hashed));
  const taskPath = writeTask(root, row, upsertSection(text, 'QA', body));
  const indexPath = writeStatus(root, row, 'qa');
  commit(root, [taskPath, indexPath], `qa: ${taskId}`, push);
  console.log(taskId);
  return taskId;
}

/** The commit that moved this row to review, if it is in the local history. */
export function reviewCommit(root, taskId) {
  const log = git(root, ['log', '--format=%H', '-n', '5', '-F', '--grep', `review: ${taskId}`, 'HEAD'], {
    allowFail: true,
  });
  if (log.status !== 0) return null;
  return log.stdout.split('\n').filter(Boolean)[0] ?? null;
}

function packageOf(file) {
  const match = file.match(/^apps\/([^/]+)\//);
  return match ? `@fade/${match[1]}` : null;
}

/** The command convention the repo already uses for a test file. */
export function checkCommand(root, testFile) {
  if (/\.test\.mjs?$/.test(testFile)) return `node --test ${join(root, testFile)}`;
  const pkg = packageOf(testFile);
  return pkg ? `pnpm --filter ${pkg} exec jest ${join(root, testFile)}` : `node --test ${join(root, testFile)}`;
}

/** Plan body (without the heading) for a review slice's own files. */
export function planTextFor(root, product, tests) {
  const lines = product.map((file) => `- \`${file}\` — product files changed by this slice.`);
  lines.push('', 'Checks:', ...tests.map((file) => `- \`${checkCommand(root, file)}\``));
  return lines.join('\n');
}

/**
 * Backfill a review row's plan from its own review commit. Writes only the task
 * file; `accept` still has to prove the test fails without the product.
 */
export function planTask(root, taskId, { push = true, dryRun = false } = {}) {
  const row = rowById(root, taskId);
  if (row.status !== 'review') throw new Error(`${taskId} is ${row.status}`);
  const text = taskText(root, row);
  const craft = craftTags(combinedTags(row, text));
  if (craft.length !== 1) throw new Error(`${taskId} has ${craft.length} craft tags`);
  const owns = loadOwns(root)[craft[0]] ?? { owns: [], except: [] };
  const anyOwns = loadAllOwns(root);
  const sha = reviewCommit(root, taskId);
  if (!sha) throw new Error(`${taskId} review commit was not found`);
  const diff = git(root, ['diff', '--name-only', `${sha}^`, sha], { allowFail: true });
  const cited = git(
    root,
    ['log', '-n', '20', '--format=', '--name-only', '-F', '--grep', `(${taskId})`, 'HEAD'],
    { allowFail: true }
  );
  const names = [
    ...new Set([
      ...(diff.status === 0 ? diff.stdout.split('\n') : []),
      ...(cited.status === 0 ? cited.stdout.split('\n') : []),
    ].filter(Boolean)),
  ];
  const product = names.filter(
    (file) => existsSync(join(root, file)) && isOwned(owns, file) && !isTestFile(file)
  );
  const tests = names.filter(
    (file) => existsSync(join(root, file)) && isOwned(anyOwns, file) && isTestFile(file)
  );
  if (product.length === 0 || tests.length === 0) {
    const code = planProblemCode(text, owns, anyOwns);
    throw new Error(`${taskId} review commit gives no owned product+test (${code})`);
  }
  const body = planTextFor(root, product, tests);
  if (dryRun) {
    console.log(body);
    return taskId;
  }
  const taskPath = writeTask(root, row, upsertSection(text, 'Implementation plan', body));
  commit(root, [taskPath], `plan: ${taskId}`, push);
  console.log(taskId);
  return taskId;
}

/**
 * Read-only burn audit: done rows whose `Done` says they are finished but whose
 * row carries no plan, check, QA record, or checked boxes.
 */
export function staleClaims(root, days = 14) {
  const rows = loadRows(root).filter((row) => row.status === 'in_progress');
  const now = Math.floor(Date.now() / 1000);
  const stale = [];
  for (const row of rows) {
    const log = git(root, ['log', '--format=%H%x09%ct', '--grep', `^claim: ${row.id}$`, 'HEAD'], { allowFail: true });
    const first = log.status === 0 ? log.stdout.trim().split('\n')[0] : '';
    if (!first) continue;
    const [sha, ct] = first.split('\t');
    const age = Math.floor((now - Number(ct)) / 86400);
    if (age < days) continue;
    const cited = git(root, ['log', `${sha}..HEAD`, '--format=%H', '-F', '--grep', `(${row.id})`], { allowFail: true });
    let product = null;
    for (const commit of cited.status === 0 ? cited.stdout.split('\n').filter(Boolean) : []) {
      const names = git(root, ['show', '--name-only', '--format=', commit]).stdout.split('\n');
      product = names.find((name) => name && !name.startsWith('backlog/') && !name.startsWith('agents/')) ?? null;
      if (product) break;
    }
    if (!product) stale.push({ id: row.id, age, claim: sha });
  }
  return stale.sort((left, right) => right.age - left.age || left.id.localeCompare(right.id));
}

export function reapStale(root, { olderThan = 14, dryRun = true, push = true, archiveDone = false, archiveOlderThan = 7 } = {}) {
  const stale = staleClaims(root, olderThan);
  const archived = [];
  if (archiveDone) {
    const cutoff = archiveOlderThan > 0 ? Date.now() - archiveOlderThan * 24 * 60 * 60 * 1000 : 0;
    const doneRows = loadRows(root).filter((r) => r.status === 'done');
    for (const row of doneRows) {
      const taskPath = join(root, 'backlog', 'tasks', row.href.split('/').pop());
      if (existsSync(taskPath)) {
        const stat = statSync(taskPath);
        const isOldEnough = archiveOlderThan === 0 || stat.mtimeMs < cutoff;
        if (isOldEnough) {
          if (dryRun) {
            const ageDays = Math.round((Date.now() - stat.mtimeMs) / (24*60*60*1000));
            console.log(`would archive: ${row.id} (${ageDays}d old)`);
          } else {
            try {
              archiveTask(root, row.id, { push, reason: 'auto-archived' });
              archived.push(row.id);
            } catch (e) {
              console.error(`${row.id}: ${e.message}`);
            }
          }
        }
      }
    }
  }
  if (stale.length === 0 && archived.length === 0 && !dryRun) {
    console.log('none');
    return [];
  }
  if (stale.length === 0 && archived.length === 0) {
    console.log('none');
    return [];
  }
  for (const entry of stale) {
    if (dryRun) {
      console.log(`${entry.id} ${entry.age}d ${entry.claim.slice(0, 8)}`);
      continue;
    }
    const row = rowById(root, entry.id);
    const indexPath = writeStatus(root, row, 'todo');
    const journal = appendJournal(root, withdrawJournalLine(entry.id));
    commit(root, [indexPath, journal], `withdraw: ${entry.id}`, push);
    console.log(entry.id);
  }
  return [...stale.map((entry) => entry.id), ...archived];
}

export function reviewReport(root) {
  const rows = loadRows(root).filter((row) => row.status === 'review');
  const ownsByTag = loadOwns(root);
  const anyOwns = loadAllOwns(root);
  const lines = [];
  for (const row of rows) {
    const text = taskText(root, row);
    const craft = craftTags(combinedTags(row, text));
    const code =
      craft.length === 1
        ? planProblemCode(text, ownsByTag[craft[0]] ?? { owns: [], except: [] }, anyOwns, anyOwns)
        : 'plan-no-owned-path';
    const sha = reviewCommit(root, row.id);
    const cited = git(root, ['log', '--name-only', '--format=', '-F', '--grep', `(${row.id})`], { allowFail: true });
    const names = [
      ...(sha ? git(root, ['show', '--name-only', '--format=', sha]).stdout.split('\n') : []),
      ...(cited.status === 0 ? cited.stdout.split('\n') : []),
    ].filter(Boolean);
    const tests = names.filter((name) => isTestFile(name));
    const problems = [];
    if (code) problems.push(code);
    if (tests.length === 0) problems.push('review-no-test');
    if (problems.length) lines.push(`${row.id}: ${problems.join(', ')}`);
  }
  return lines.length ? lines : ['every review flip carries a test and a runnable plan'];
}

export function auditReport(root) {
  const rows = loadRows(root).filter((row) => row.status === 'done');
  const findings = [];
  for (const row of rows) {
    const text = taskText(root, row);
    const plan = parsePlan(text);
    const reasons = [];
    if (plan.paths.length === 0 || /^- \[ \] Implementation item 1/m.test(text)) reasons.push('plan');
    if (plan.commands.length === 0) reasons.push('check');
    if (!/^## QA/m.test(text)) reasons.push('qa');
    if (/^- \[ \]/m.test(sectionBody(text, 'Done'))) reasons.push('done-box');
    if (reasons.length) findings.push(`${row.id}: ${reasons.join(', ')}`);
  }
  const lines = [`audit: ${rows.length} done rows, ${findings.length} without evidence`];
  const shown = findings.slice(0, 40);
  lines.push(...shown.map((line) => `missing ${line}`));
  if (findings.length > shown.length) lines.push(`… ${findings.length - shown.length} more`);
  return lines;
}

/** Ownership gaps the accept path can trip over, without changing any file. */
export function ownershipReport(root) {
  const ownsByTag = loadOwns(root);
  const anyOwns = loadAllOwns(root);
  const rows = loadRows(root).filter((row) => row.status === 'review');
  const lines = [];
  for (const row of rows) {
    const text = taskText(root, row);
    const craft = craftTags(combinedTags(row, text));
    const paths = parsePlan(text).paths.filter((file) => existsSync(join(root, file)));
    if (paths.length === 0) continue;
    const owns = craft.length === 1 ? ownsByTag[craft[0]] ?? { owns: [], except: [] } : { owns: [], except: [] };
    const unownedProduct = paths.filter((file) => !isTestFile(file) && !isOwned(owns, file));
    const unownedTests = paths.filter((file) => isTestFile(file) && !isOwned(anyOwns, file));
    if (unownedProduct.length || unownedTests.length) {
      const parts = [];
      if (unownedProduct.length) parts.push(`product ${unownedProduct[0]}`);
      if (unownedTests.length) parts.push(`test ${unownedTests[0]}`);
      lines.push(`${row.id} (${craft.join('+') || 'no craft'}): ${parts.join('; ')}`);
    }
  }
  return lines.length ? lines : ['no plan names an unowned path'];
}

export function withdrawTask(root, taskId, { push = true } = {}) {
  const row = rowById(root, taskId);
  if (row.status !== 'review') throw new Error(`${taskId} is ${row.status}`);
  const tags = combinedTags(row, taskText(root, row));
  const craft = craftTags(tags);
  const owns = craft.length === 1 ? loadOwns(root)[craft[0]] ?? { owns: [], except: [] } : { owns: [], except: [] };
  const evidence = filesCoveringReview(root, taskId, owns);
  if (craft.length === 1 && !evidence.found) throw new Error(`${taskId} review commit was not found`);
  if (craft.length === 1 && evidence.files.length > 0) {
    throw new Error(`${taskId} review has product files`);
  }
  const indexPath = writeStatus(root, row, 'todo');
  const journal = appendJournal(root, withdrawJournalLine(taskId));
  commit(root, [indexPath, journal], `withdraw: ${taskId}`, push);
  console.log(taskId);
  return taskId;
}

/** Plan paths as the repo writes them, without a leading `platform/` or trailing slash. */
export const normalizePlanPath = (path) => path.replace(/^platform\//, '').replace(/\/+$/, '');

/**
 * A path a status change may look at: backlog bookkeeping, or something under a
 * path the row's plan names. Anything else in the worktree belongs to other work
 * in progress and must not block this row.
 */
export const inScope = (file, planned) =>
  file.startsWith('backlog/') ||
  file.startsWith('agents/') ||
  planned.some(
    (path) =>
      path.length > 0 &&
      // A plan can mention a workspace root in prose; taking it as scope would
      // pull in every other seat's work in progress under that root.
      !isWorkspaceRoot(path) &&
      (file === path || file.startsWith(`${path}/`))
  );

/** `## Done` items the row has not ticked — the promise `done` never checked. */
export const unfinishedDoneItems = (text) =>
  [...sectionBody(text, 'Done').matchAll(/^- \[ \] (.+)$/gm)].map((match) => match[1].trim());

/** Run a plan check against its baseline; `--save` records today's failures. */
export function baselineCommand(root, command, { save = false } = {}) {
  if (!command) throw new Error('--command is required');
  const result = runCheck(root, command);
  const output = `${result.stdout ?? ''}\n${result.stderr ?? ''}`;
  if (save) {
    const count = recordBaseline(root, command, output);
    console.log(`baseline: ${count} known lines for ${command}`);
    return { saved: count };
  }
  const report = checkAgainstBaseline(root, command, output);
  if (report.clean) {
    console.log(`baseline: no new failures (${report.known} known lines)`);
    return report;
  }
  for (const line of report.added) console.error(`new: ${line}`);
  throw new Error(`${report.added.length} new failure(s) in ${command}`);
}

function flag(argv, name) {
  const index = argv.indexOf(name);
  return index === -1 ? undefined : argv[index + 1];
}



function archiveHistoryFile(root) {
  return join(root, 'backlog', '.archive-history.jsonl');
}

function appendArchiveHistory(root, taskId, reason, by = 'system') {
  const historyPath = archiveHistoryFile(root);
  const line = `${new Date().toISOString()} | ${taskId} | ${by} | ${reason}\n`;
  const existing = existsSync(historyPath) ? readFileSync(historyPath, 'utf8') : '';
  writeFileSync(historyPath, existing + line);
}

const historyId = (line) => line.split(' | ')[1];

/**
 * The records every archive leaves behind: one history line per task and an
 * entry in the structured dependency map.
 *
 * They used to be written only by the per-row path, after its commit, so a bulk
 * archive left 155 tasks invisible to history and to any later dependency
 * lookup. Both paths record here, and the caller stages the returned files in
 * the same commit — an untracked file under `backlog/` is someone's dirty work
 * as far as `claim` is concerned.
 */
export function recordArchiveBookkeeping(root, entries, { by = 'gate' } = {}) {
  const historyPath = archiveHistoryFile(root);
  const depsPath = join(root, 'backlog', 'tasks', '_archive', 'deps.json');
  const recorded = new Set(readArchiveHistory(root).map(historyId));
  for (const entry of entries) {
    if (recorded.has(entry.id)) continue;
    appendArchiveHistory(root, entry.id, `archived via gate (reason: ${entry.reason})`, by);
    recorded.add(entry.id);
  }
  const map = archiveDependencyMap(root);
  const stamp = new Date().toISOString();
  let changed = false;
  for (const entry of entries) {
    const current = map[entry.id];
    if (current && current.status === 'done' && current.reason === entry.reason) continue;
    map[entry.id] = { status: 'done', archivedAt: stamp, reason: entry.reason };
    changed = true;
  }
  if (changed) {
    mkdirSync(dirname(depsPath), { recursive: true });
    writeFileSync(depsPath, `${JSON.stringify(map, null, 2)}\n`);
  }
  return [historyPath, depsPath].filter((path) => existsSync(path));
}

/**
 * Write the records an earlier bulk archive skipped, for the tasks the archive
 * index says were archived on `date`. Idempotent: a second run adds nothing.
 */
export function backfillArchiveBookkeeping(root, { date, push = true } = {}) {
  const day = date ?? new Date().toISOString().slice(0, 10);
  const archiveIndex = join(root, 'backlog', 'tasks', '_archive', 'index.md');
  if (!existsSync(archiveIndex)) throw new Error('no archive index to backfill from');
  const entries = [];
  const seen = new Set();
  for (const line of readFileSync(archiveIndex, 'utf8').split('\n')) {
    const match = line.match(/^- \*\*(.+?)\*\* \(([^)]+)\).*— archived (\d{4}-\d{2}-\d{2})$/);
    if (!match || match[3] !== day || seen.has(match[1])) continue;
    seen.add(match[1]);
    entries.push({ id: match[1], reason: match[2] });
  }
  if (entries.length === 0) throw new Error(`no archived tasks dated ${day}`);
  const recorded = new Set(readArchiveHistory(root).map(historyId));
  const missing = entries.filter((entry) => !recorded.has(entry.id));
  const files = recordArchiveBookkeeping(root, entries, { by: 'gate-backfill' });
  if (missing.length) {
    commit(
      root,
      files,
      `archive: backfill history and dependency records for ${missing.length} tasks archived ${day}`,
      push
    );
  }
  console.log(`backfilled ${missing.length} of ${entries.length} rows archived ${day}`);
  return { entries: entries.length, missing: missing.length };
}

function readArchiveHistory(root) {
  const historyPath = archiveHistoryFile(root);
  if (!existsSync(historyPath)) return [];
  return readFileSync(historyPath, 'utf8').trim().split('\n').filter((line) => line.length > 0);
}

function clearArchiveHistory(root) {
  const historyPath = archiveHistoryFile(root);
  if (existsSync(historyPath)) unlinkSync(historyPath);
}


/**
 * Archive every done row in one commit.
 *
 * Per-row archiving produced one commit and one push per row, so a 62-row reap
 * became 62 commits for a single logical operation. The moves, the index edits,
 * the journal and the summary are one change and belong in one commit.
 */
function bulkArchiveOnce(root, rows, { reason, push, dryRun }) {
  if (dryRun) {
    for (const row of rows) console.log(`would archive: ${row.id}`);
    return rows.map((row) => row.id);
  }
  const year = String(new Date().getFullYear());
  const month = String(new Date().getMonth() + 1).padStart(2, '0');
  const archiveDir = join(root, 'backlog', 'tasks', '_archive', year, month);
  mkdirSync(archiveDir, { recursive: true });
  const touched = [];
  const journalLines = [];
  const archiveLines = [];
  for (const row of rows) {
    const name = row.href.split('/').pop();
    const from = join(root, 'backlog', 'tasks', name);
    const to = join(archiveDir, name);
    if (existsSync(from)) {
      writeFileSync(to, readFileSync(from));
      unlinkSync(from);
      // Both sides: git needs the new path added and the old path's deletion
      // staged, or the archive commit leaves 155 deletions in the worktree.
      touched.push(to, from);
    }
    const indexPath = join(root, 'backlog', 'index', row.file);
    const text = readFileSync(indexPath, 'utf8');
    writeFileSync(
      indexPath,
      text
        .split('\n')
        .filter((line) => parseIndexRow(line)?.id !== row.id)
        .join('\n')
    );
    touched.push(indexPath);
    journalLines.push(`- **${row.id}** → archive. Moved to _archive/${year}/${month}/${name}.`);
    archiveLines.push(
      `- **${row.id}** (${reason}) — archived ${new Date().toISOString().slice(0, 10)}`
    );
  }
  refreshSummary(root);
  const journalPath = journalFile(root);
  let journalText = existsSync(journalPath) ? readFileSync(journalPath, 'utf8') : '# Journal\n\n';
  for (const line of journalLines) journalText = insertJournal(journalText, line);
  writeFileSync(journalPath, journalText);
  touched.push(journalPath);
  const archiveIndex = join(root, 'backlog', 'tasks', '_archive', 'index.md');
  const existing = existsSync(archiveIndex) ? readFileSync(archiveIndex, 'utf8') : '# Archive Index\n\n';
  writeFileSync(archiveIndex, `${existing.trimEnd()}\n${archiveLines.join('\n')}\n`);
  touched.push(archiveIndex);
  // Same records the per-row path writes: one history line and one dependency
  // entry per task, plus the note on anything that depended on it.
  for (const row of rows) {
    const notified = archiveNotify(root, row.id);
    touched.push(...notified.files);
  }
  touched.push(...recordArchiveBookkeeping(root, rows.map((row) => ({ id: row.id, reason }))));
  const readme = join(root, 'backlog', 'README.md');
  if (existsSync(readme)) touched.push(readme);
  commit(root, touched, `archive: ${rows.length} done tasks`, push);
  console.log(`archived ${rows.length} done tasks in one commit`);
  return rows.map((row) => row.id);
}

export function bulkArchive(
  root,
  { reason = 'completed', push = true, dryRun = false, singleCommit = false } = {}
) {
  const rows = loadRows(root).filter((r) => r.status === 'done');
  if (singleCommit) return bulkArchiveOnce(root, rows, { reason, push, dryRun });
  const archived = [];
  for (const row of rows) {
    if (dryRun) {
      console.log(`would archive: ${row.id}`);
      continue;
    }
    try {
      archiveTask(root, row.id, { push, reason });
      archived.push(row.id);
    } catch (e) {
      console.error(`${row.id}: ${e.message}`);
    }
  }
  if (!dryRun) console.log(`archived ${archived.length} of ${rows.length} done tasks`);
  return archived;
}

export function autoArchive(root, { olderThan = 7, push = true, dryRun = true } = {}) {
  const cutoff = Date.now() - olderThan * 24 * 60 * 60 * 1000;
  const rows = loadRows(root).filter((r) => r.status === 'done');
  const candidates = [];
  for (const row of rows) {
    // Check if task file has a done date older than cutoff
    const text = taskText(root, row);
    const doneMatch = text.match(/\*\*Done\*\*:\s*\[?(true|false)\]?/);
    // Use file mtime as fallback
    const taskPath = join(root, 'backlog', 'tasks', row.href.split('/').pop());
    if (existsSync(taskPath)) {
      const stat = statSync(taskPath);
      if (stat.mtimeMs < cutoff) candidates.push(row.id);
    }
  }
  if (dryRun) {
    for (const id of candidates) console.log(`would auto-archive: ${id}`);
    return candidates;
  }
  return bulkArchive(root, { reason: 'auto-archived', push, dryRun: false });
}

export function archiveTask(root, taskId, { push = true, reason = 'completed' } = {}) {
  const row = rowById(root, taskId);
  // Refuse to archive a task that is not yet done.
  if (row.status !== 'done') throw new Error(`${taskId} cannot archive: task is not done (status: ${row.status})`);
  // Quality gate: verify QA passes and planned files exist before archiving.
  const taskTextContent = taskText(root, row);
  const plan = parsePlan(taskTextContent);
  if (plan.commands.length > 0 && !qaPasses(taskTextContent, plan.commands)) {
    throw new Error(`${taskId} cannot archive: QA does not pass`);
  }
  const missingFiles = plan.paths.filter((p) => !existsSync(join(root, p.replace(/^platform\//, ''))));
  if (missingFiles.length > 0) {
    throw new Error(`${taskId} cannot archive: planned files missing (${missingFiles.join(', ')})`);
  }
  // Refuse to archive a task while any open row depends on it.
  for (const r of loadRows(root)) {
    if (r.id === row.id || r.status === 'done' || r.status === 'split') continue;
    if (dependencyIds(taskText(root, r)).includes(row.id)) {
      throw new Error(`${taskId} cannot archive: ${r.id} depends on it`);
    }
  }
  // Determine target archive path.
  const archiveYear = new Date().getFullYear().toString();
  const archiveMonth = String(new Date().getMonth() + 1).padStart(2, '0');
  const archiveDir = join(root, 'backlog', 'tasks', '_archive', archiveYear, archiveMonth);
  mkdirSync(archiveDir, { recursive: true });
  const archiveFileName = row.href.split('/').pop();
  // Read the current task file.
  const taskPath = join(root, 'backlog', 'tasks', archiveFileName);
  const taskContent = existsSync(taskPath) ? readFileSync(taskPath, 'utf8') : '';
  // Move the file to archive.
  const archivePath = join(archiveDir, archiveFileName);
  writeFileSync(archivePath, taskContent.endsWith('\n') ? taskContent : `${taskContent}\n`);
  if (existsSync(taskPath)) unlinkSync(taskPath);
  // Remove the index row.
  const indexPath = join(root, 'backlog', 'index', row.file);
  const idxText = readFileSync(indexPath, 'utf8');
  const next = idxText.split('\n').filter((line) => {
    const parsed = parseIndexRow(line);
    return parsed?.id !== row.id;
  }).join('\n');
  writeFileSync(indexPath, next);
  // Refresh counts and journal.
  const journalPath = journalFile(root);
  const journalText = existsSync(journalPath) ? readFileSync(journalPath, 'utf8') : '# Journal\n\n';
  const archiveLine = `- **${taskId}** → archive. Moved to _archive/${archiveYear}/${archiveMonth}/${archiveFileName}.`;
  const updatedJournal = insertJournal(journalText, archiveLine);
  writeFileSync(journalPath, updatedJournal);
  // Generate summary from implementation notes.
  const implNotes = sectionBody(taskTextContent, 'Implementation notes') || '';
  const summary = implNotes.split('\n').filter((l) => l.trim()).slice(0, 3).join(' ').slice(0, 120) || 'no summary';
  // Update archive index.
  const archiveIndex = join(root, 'backlog', 'tasks', '_archive', 'index.md');
  const indexLine = `- **${taskId}** (${reason}) — ${summary} — archived ${new Date().toISOString().slice(0, 10)}`;
  const existingIndex = existsSync(archiveIndex) ? readFileSync(archiveIndex, 'utf8') : '# Archive Index\n\n';
  writeFileSync(archiveIndex, `${existingIndex.trimEnd()}\n${indexLine}\n`);
  // The records every archive leaves behind go in the same commit as the move:
  // history, dependency map, and a note on each row that was waiting on this
  // one. Written after the commit they sat untracked, and `claim` reads an
  // untracked file under `backlog/` as work in progress.
  const notified = archiveNotify(root, taskId);
  const bookkeeping = recordArchiveBookkeeping(root, [{ id: taskId, reason }]);
  commit(
    root,
    [indexPath, archivePath, journalPath, archiveIndex, ...notified.files, ...bookkeeping],
    `archive: ${taskId}`,
    push
  );
  console.log(taskId);
  return taskId;
}

export function recoverTask(root, taskId, { push = true } = {}) {
  const archivedText = archivedTaskText(root, taskId);
  if (!archivedText) throw new Error(`${taskId} is not in the archive`);
  // Safety: refuse if task already exists in active backlog.
  const activeRows = loadRows(root);
  if (activeRows.some((r) => r.id === taskId)) {
    throw new Error(`${taskId} already exists in active backlog — cannot recover`);
  }
  // Find the archived file path.
  let archivePath = null;
  const dir = join(root, 'backlog', 'tasks', '_archive');
  const stack = [dir];
  while (stack.length) {
    const current = stack.pop();
    if (!existsSync(current)) continue;
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const path = join(current, entry.name);
      if (entry.isDirectory()) stack.push(path);
      else if (entry.name === `${taskId}.md` || entry.name.startsWith(`${taskId}-`)) {
        archivePath = path;
        break;
      }
    }
    if (archivePath) break;
  }
  if (!archivePath) throw new Error(`${taskId} archive file not found`);
  // Restore the file to backlog/tasks/.
  const taskPath = join(root, 'backlog', 'tasks', `${taskId}.md`);
  writeFileSync(taskPath, archivedText.endsWith('\n') ? archivedText : `${archivedText}\n`);
  // Re-add to index.
  const indexPath = join(root, 'backlog', 'index', 'm0.md');
  const row = parseIndexRow(`| [${taskId}](${taskPath.replace(root + '/', '')}) | Recovered | — | backend | middle | todo |`);
  const idxText = existsSync(indexPath) ? readFileSync(indexPath, 'utf8') : '';
  // Simple append - not ideal but works for recovery
  writeFileSync(indexPath, `${idxText}\n${row.line}`.trim() + '\n');
  // Remove from archive.
  unlinkSync(archivePath);
  // Log recovery.
  appendArchiveHistory(root, taskId, 'recovered from archive', 'gate');
  commit(root, [taskPath, indexPath, archivePath], `recover: ${taskId}`, push);
  console.log(taskId);
  return taskId;
}

export function verifyArchive(root) {
  const findings = [];
  const archiveDir = join(root, 'backlog', 'tasks', '_archive');
  if (!existsSync(archiveDir)) return ['archive directory not found'];
  
  // Collect all archived task IDs
  const archivedIds = new Set();
  const stack = [archiveDir];
  while (stack.length) {
    const current = stack.pop();
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const path = join(current, entry.name);
      if (entry.isDirectory()) stack.push(path);
      else if (entry.name.endsWith('.md')) {
        const id = entry.name.replace(/\.md$/, '');
        archivedIds.add(id);
      }
    }
  }
  
  // Check that archived tasks are not in the index
  const rows = loadRows(root);
  for (const row of rows) {
    if (archivedIds.has(row.id)) {
      findings.push(`${row.id}: archived but still in index`);
    }
  }
  
  // Check that index rows for archived tasks are missing
  // (i.e., any task in _archive/ that's not in the index is correctly archived)
  // This is informational, not an error
  
  return findings.length ? findings : ['archive integrity OK'];
}

export function archiveSearch(root, query) {
  const results = [];
  const dir = join(root, 'backlog', 'tasks', '_archive');
  if (!existsSync(dir)) return results;
  const stack = [dir];
  while (stack.length) {
    const current = stack.pop();
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const path = join(current, entry.name);
      if (entry.isDirectory()) stack.push(path);
      else if (entry.name.endsWith('.md')) {
        const text = readFileSync(path, 'utf8');
        if (text.toLowerCase().includes(query.toLowerCase())) {
          const id = entry.name.replace(/\.md$/, '');
          results.push({ id, path, excerpt: text.slice(0, 200) });
        }
      }
    }
  }
  return results;
}

export function archiveVolume(root) {
  const archiveDir = join(root, 'backlog', 'tasks', '_archive');
  if (!existsSync(archiveDir)) return { total: 0, byMonth: {} };
  const byMonth = {};
  let total = 0;
  const stack = [archiveDir];
  while (stack.length) {
    const current = stack.pop();
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const path = join(current, entry.name);
      if (entry.isDirectory()) stack.push(path);
      else if (entry.name.endsWith('.md')) {
        total++;
        // Extract month from path
        const rel = path.replace(archiveDir + '/', '');
        const parts = rel.split('/');
        if (parts.length >= 2) {
          const month = `${parts[0]}-${parts[1]}`;
          byMonth[month] = (byMonth[month] || 0) + 1;
        }
      }
    }
  }
  return { total, byMonth };
}

export function pruneArchive(root, { olderThan = 180, dryRun = true, push = true } = {}) {
  const cutoff = Date.now() - olderThan * 24 * 60 * 60 * 1000;
  const archiveDir = join(root, 'backlog', 'tasks', '_archive');
  if (!existsSync(archiveDir)) return [];
  const pruned = [];
  const stack = [archiveDir];
  while (stack.length) {
    const current = stack.pop();
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const path = join(current, entry.name);
      if (entry.isDirectory()) {
        stack.push(path);
      } else if (entry.name.endsWith('.md') && entry.name !== 'index.md') {
        const stat = statSync(path);
        if (stat.mtimeMs < cutoff) {
          if (dryRun) {
            console.log(`would prune: ${entry.name} (${Math.round((Date.now() - stat.mtimeMs) / (24*60*60*1000))}d old)`);
          } else {
            unlinkSync(path);
            pruned.push(entry.name);
          }
        }
      }
    }
  }
  if (!dryRun) console.log(`pruned ${pruned.length} archived tasks older than ${olderThan} days`);
  return pruned;
}
export function archiveReplay(root, taskId) {
  const sha = shippingCommit(root, taskId);
  if (!sha) throw new Error(`no shipping commit found for ${taskId}`);
  // Show the diff of the archive commit
  const diff = git(root, ['show', '--stat', sha], { allowFail: true });
  if (diff.status !== 0) throw new Error(`failed to get diff for ${taskId}`);
  console.log(`Archive commit for ${taskId}: ${sha}`);
  console.log(diff.stdout);
  return sha;
}
export function archiveNotify(root, taskId) {
  const allRows = loadRows(root);
  const dependents = allRows.filter((r) => {
    const deps = dependencyIds(taskText(root, r));
    return deps.includes(taskId);
  });
  const files = [];
  for (const dep of dependents) {
    const taskPath = join(root, 'backlog', 'tasks', dep.href.split('/').pop());
    if (existsSync(taskPath)) {
      const text = readFileSync(taskPath, 'utf8');
      const note = `\n> **Note**: Dependency ${taskId} has been archived.\n`;
      if (!text.includes(note.trim())) {
        writeFileSync(taskPath, text.trimEnd() + '\n' + note);
        files.push(taskPath);
      }
    }
  }
  return { ids: dependents.map((r) => r.id), files };
}

export function archivedDependencyStatus(root, id) {
  const archiveIndex = join(root, 'backlog', 'tasks', '_archive', 'index.md');
  if (!existsSync(archiveIndex)) return null;
  const text = readFileSync(archiveIndex, 'utf8');
  const match = text.match(new RegExp(`\\*\\*${id}\\*\\* \\(([^)]+)\\)`));
  if (!match) return null;
  return { id, reason: match[1], archived: true };
}

export function archiveIntegrityCheck(root) {
  // Pre-push / CI check: verify no archived task is referenced in active index or task files.
  const findings = [];
  const archiveDir = join(root, 'backlog', 'tasks', '_archive');
  if (!existsSync(archiveDir)) return findings;
  const archivedIds = new Set();
  const stack = [archiveDir];
  while (stack.length) {
    const current = stack.pop();
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const path = join(current, entry.name);
      if (entry.isDirectory()) stack.push(path);
      else if (entry.name.endsWith('.md') && entry.name !== 'index.md') {
        archivedIds.add(entry.name.replace(/\.md$/, ''));
      }
    }
  }
  // Check active index rows
  const rows = loadRows(root);
  for (const row of rows) {
    if (archivedIds.has(row.id)) {
      findings.push(`${row.id}: archived but still in active index`);
    }
  }
  // Check active task files for references to archived tasks
  for (const row of rows) {
    const text = taskText(root, row);
    const deps = dependencyIds(text);
    for (const dep of deps) {
      if (archivedIds.has(dep)) {
        // This is OK if the dep is archived and done — but flag for awareness
        findings.push(`${row.id}: depends on archived task ${dep}`);
      }
    }
  }
  return findings;
}

export function archiveDependencyMap(root) {
  const depsPath = join(root, 'backlog', 'tasks', '_archive', 'deps.json');
  let map = {};
  if (existsSync(depsPath)) {
    try { map = JSON.parse(readFileSync(depsPath, 'utf8')); } catch { map = {}; }
  }
  return map;
}

export function updateArchiveDependencyMap(root, taskId, reason = 'completed') {
  return recordArchiveBookkeeping(root, [{ id: taskId, reason }]);
}

export function resolveArchivedDependency(root, id) {
  const map = archiveDependencyMap(root);
  if (map[id]) return map[id];
  // Fallback to archive index
  const status = archivedDependencyStatus(root, id);
  if (status) return { status: 'done', archivedAt: null, reason: status.reason };
  return null;
}
export function archiveKnowledgeSearch(root, query) {
  const results = [];
  const dir = join(root, 'backlog', 'tasks', '_archive');
  if (!existsSync(dir)) return results;
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const stack = [dir];
  while (stack.length) {
    const current = stack.pop();
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const path = join(current, entry.name);
      if (entry.isDirectory()) stack.push(path);
      else if (entry.name.endsWith('.md') && entry.name !== 'index.md') {
        const text = readFileSync(path, 'utf8');
        const lower = text.toLowerCase();
        const score = terms.reduce((s, t) => s + (lower.includes(t) ? 1 : 0), 0);
        if (score > 0) {
          const id = entry.name.replace(/\.md$/, '');
          // Extract first meaningful line as snippet
          const lines = text.split('\n').filter((l) => l.trim() && !l.startsWith('#'));
          const snippet = lines.slice(0, 2).join(' ').slice(0, 150);
          results.push({ id, path, score, snippet });
        }
      }
    }
  }
  return results.sort((a, b) => b.score - a.score);
}
export function archiveSizeBudget(root, { warnAt = 100 * 1024 * 1024, pruneAt = 500 * 1024 * 1024 } = {}) {
  const archiveDir = join(root, 'backlog', 'tasks', '_archive');
  if (!existsSync(archiveDir)) return { totalBytes: 0, status: 'ok', message: 'archive empty' };
  let totalBytes = 0;
  const stack = [archiveDir];
  while (stack.length) {
    const current = stack.pop();
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const path = join(current, entry.name);
      if (entry.isDirectory()) stack.push(path);
      else totalBytes += statSync(path).size;
    }
  }
  if (totalBytes >= pruneAt) return { totalBytes, status: 'prune', message: `archive exceeds ${Math.round(pruneAt/1024/1024)}MB — run prune-archive` };
  if (totalBytes >= warnAt) return { totalBytes, status: 'warn', message: `archive approaching ${Math.round(warnAt/1024/1024)}MB limit` };
  return { totalBytes, status: 'ok', message: `archive size OK (${Math.round(totalBytes/1024)}KB)` };
}
export function archiveCiGate(root) {
  const findings = [];
  // Check 1: no archived task in active index
  const integrityFindings = archiveIntegrityCheck(root);
  findings.push(...integrityFindings);
  // Check 2: no done tasks older than 7 days unarchived
  const rows = loadRows(root).filter((r) => r.status === 'done');
  if (rows.length > 0) {
    findings.push(`${rows.length} done tasks are unarchived — run 'gate bulk-archive'`);
  }
  // Check 3: archive size budget
  const budget = archiveSizeBudget(root);
  if (budget.status === 'prune') findings.push(budget.message);
  return findings;
}

const isCli = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isCli) {
  const root = process.cwd();
  const push = !process.argv.includes('--no-push');
  const command = process.argv[2];
  try {
    if (command === 'claim')
      claimTask(root, flag(process.argv, '--seat'), { push, taskId: flag(process.argv, '--task') });
    else if (command === 'review') {
      reviewTask(root, flag(process.argv, '--seat'), flag(process.argv, '--task'), { push });
    } else if (command === 'accept') acceptTask(root, flag(process.argv, '--task'), { push, dryRun: process.argv.includes('--dry-run') });
    else if (command === 'qa') qaTask(root, flag(process.argv, '--task'), { push });
    else if (command === 'done') doneTask(root, flag(process.argv, '--task'), { push });
    else if (command === 'withdraw') withdrawTask(root, flag(process.argv, '--task'), { push });
    else if (command === 'archive') archiveTask(root, flag(process.argv, '--task'), { push, reason: flag(process.argv, '--reason') ?? 'completed' });
    else if (command === 'bulk-archive')
      bulkArchive(root, {
        push,
        dryRun: process.argv.includes('--dry-run'),
        singleCommit: process.argv.includes('--single-commit'),
      });
    else if (command === 'auto-archive') autoArchive(root, { olderThan: Number(flag(process.argv, '--older-than') ?? 7), push, dryRun: !process.argv.includes('--apply') });
    else if (command === 'prune-archive') pruneArchive(root, { olderThan: Number(flag(process.argv, '--older-than') ?? 180), dryRun: !process.argv.includes('--apply'), push });
    else if (command === 'archive-replay') archiveReplay(root, flag(process.argv, '--task'));
    else if (command === 'archive-integrity') {
      const findings = archiveIntegrityCheck(root);
      for (const f of findings) console.log(f);
      if (findings.length === 0) console.log('archive integrity OK');
    }
    else if (command === 'archive-kb-search') {
      const results = archiveKnowledgeSearch(root, flag(process.argv, '--query') ?? '');
      for (const r of results) console.log(`${r.id} (score: ${r.score}): ${r.snippet}`);
      if (results.length === 0) console.log('none');
    }
    else if (command === 'archive-size') {
      const budget = archiveSizeBudget(root);
      console.log(budget.message);
    }
    else if (command === 'archive-ci-gate') {
      const findings = archiveCiGate(root);
      for (const f of findings) console.log(f);
      if (findings.length === 0) console.log('CI gate passed');
    }
    else if (command === 'recover') recoverTask(root, flag(process.argv, '--task'), { push });
    else if (command === 'archive-backfill')
      backfillArchiveBookkeeping(root, { date: flag(process.argv, '--date'), push });
    else if (command === 'verify-archive') {
      for (const line of verifyArchive(root)) console.log(line);
    }
    else if (command === 'archive-search') {
      const results = archiveSearch(root, flag(process.argv, '--query') ?? '');
      for (const r of results) console.log(`${r.id}: ${r.excerpt.slice(0, 80)}`);
      if (results.length === 0) console.log('none');
    }
    else if (command === 'archive-volume') {
      const vol = archiveVolume(root);
      console.log(`total: ${vol.total}`);
      for (const [month, count] of Object.entries(vol.byMonth)) console.log(`${month}: ${count}`);
    }
    else if (command === 'plan') planTask(root, flag(process.argv, '--task'), { push, dryRun: process.argv.includes('--dry-run') });
    else if (command === 'reap') {
      const older = Number(flag(process.argv, '--older-than') ?? 14);
      reapStale(root, { olderThan: Number.isFinite(older) ? older : 14, dryRun: !process.argv.includes('--apply'), push, archiveDone: process.argv.includes('--archive-done'), archiveOlderThan: Number(flag(process.argv, '--archive-older-than') ?? 7) });
    } else if (command === 'review-audit') {
      for (const line of reviewReport(root)) console.log(line);
    }
    else if (command === 'audit') {
      for (const line of auditReport(root)) console.log(line);
    } else if (command === 'owns') {
      for (const line of ownershipReport(root)) console.log(line);
    }
    else if (command === 'next') {
      const entries = nextTasks(root, flag(process.argv, '--seat'));
      if (process.argv.includes('--needs-plan')) {
        // Rows whose only gap is the plan: the queue a plan backfill works through.
        const waiting = entries.filter((entry) => isPlanCode(entry.code));
        for (const entry of waiting) console.log(`${entry.code}  ${entry.id}`);
        if (waiting.length === 0) console.log('none');
      } else {
        const ready = entries.filter((entry) => !entry.reason);
        for (const entry of ready) console.log(`ready  ${entry.id}`);
        for (const entry of entries) {
          if (entry.reason) console.log(`blocked ${entry.id}: ${entry.reason}`);
        }
        if (ready.length === 0) console.log('none ready');
      }
    } else if (command === 'triage') {
      for (const line of triageReport(root)) console.log(line);
    } else if (command === 'refresh-summary') {
      const path = refreshSummary(root);
      if (!path) console.log('no backlog/README.md');
      else if (process.argv.includes('--no-push')) console.log(path);
      else {
        commit(root, [path], 'docs: refresh the backlog summary', push);
        console.log('summary refreshed');
      }
    } else if (command === 'baseline') {
      baselineCommand(root, flag(process.argv, '--command'), {
        save: process.argv.includes('--save'),
      });
    } else if (command === 'verify-range') {
      const result = verifyRange(root, flag(process.argv, '--from'), flag(process.argv, '--to'));
      if (!result.ok) fail(result.errors);
    } else {
      throw new Error('use claim, next, review, accept, qa, done, withdraw, archive, recover, plan, audit, owns, triage, reap, review-audit, verify-range, verify-archive, archive-search, or archive-volume');
    }
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
