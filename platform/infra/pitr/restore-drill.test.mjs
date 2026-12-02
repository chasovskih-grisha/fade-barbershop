// T-6008a: тест справжнього drill-у відновлення. Postgres тут не потрібен —
// тест підставляє власні pg_dump/pg_restore/psql через DRILL_* і перевіряє
// саме логіку: бекап → чиста база → відновлення → порівняння рядків.
// Поведінка, яку тест фіксує: збіг рядків дає нуль і друкує RTO/RPO, а
// розбіжність чи збій відновлення — ненульовий вихід.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

import {
  DEFAULT_RETENTION_POLICY,
  describeRetention,
  retentionProblems,
} from './retention-policy.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const script = join(here, 'restore-drill.sh');

const SOURCE_DSN = 'postgresql://drill:drill@127.0.0.1:1/drillsource';
const TARGET_DB = 'fade_restore_drill';

/** Створює фейкові клієнти Postgres у тимчасовому bin. */
function harness({ source = {}, target = {}, restoreExit = 0 } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'restore-drill-'));
  const bin = join(root, 'bin');
  const log = join(root, 'calls.log');
  mkdirSync(bin);
  writeFileSync(log, '');

  const counts = { drillsource: source, [TARGET_DB]: target };

  writeFileSync(
    join(bin, 'psql'),
    `#!/usr/bin/env bash
set -euo pipefail
echo "psql $*" >> ${JSON.stringify(log)}
dsn=''
query=''
while [ $# -gt 0 ]; do
  case "$1" in
    --dbname) dsn="$2"; shift 2 ;;
    -c) query="$2"; shift 2 ;;
    -tAc) query="$2"; shift 2 ;;
    *) shift ;;
  esac
done
db=\${dsn##*/}
db=\${db%%\\?*}
case "$query" in
  "select tablename"*) printf 'Booking\\nClientProfile\\n' ;;
  'select count('*)
    table=\${query#*from \\"}
    table=\${table%%\\"*}
    file=${JSON.stringify(root)}/counts/$db/$table
    if [ -f "$file" ]; then cat "$file"; else echo 0; fi ;;
  *) : ;;
esac
`,
    { mode: 0o755 }
  );

  writeFileSync(
    join(bin, 'pg_dump'),
    `#!/usr/bin/env bash
set -euo pipefail
echo "pg_dump $*" >> ${JSON.stringify(log)}
for arg in "$@"; do prev="$arg"; done
file=''
while [ $# -gt 0 ]; do
  case "$1" in
    --file=*) file="\${1#--file=}"; shift ;;
    --file) file="$2"; shift 2 ;;
    *) shift ;;
  esac
done
[ -n "$file" ] && printf 'drill dump' > "$file"
`,
    { mode: 0o755 }
  );

  writeFileSync(
    join(bin, 'pg_restore'),
    `#!/usr/bin/env bash
set -euo pipefail
echo "pg_restore $*" >> ${JSON.stringify(log)}
exit ${restoreExit}
`,
    { mode: 0o755 }
  );

  for (const [db, tableCounts] of Object.entries(counts)) {
    mkdirSync(join(root, 'counts', db), { recursive: true });
    for (const [table, value] of Object.entries(tableCounts)) {
      writeFileSync(join(root, 'counts', db, table), String(value));
    }
  }

  return { root, bin, log };
}

function drill(env) {
  const result = spawnSync('bash', [script], {
    encoding: 'utf8',
    env: {
      ...process.env,
      SOURCE_DSN,
      DRILL_TARGET_DB: TARGET_DB,
      DRILL_PSQL: join(env.bin, 'psql'),
      DRILL_PG_DUMP: join(env.bin, 'pg_dump'),
      DRILL_PG_RESTORE: join(env.bin, 'pg_restore'),
      ...(env.extra ?? {}),
    },
  });
  return { ...result, calls: readFileSync(env.log, 'utf8') };
}

test('a drill whose restored rows match exits 0 and prints RTO/RPO', () => {
  const env = harness({ source: { Booking: 4, ClientProfile: 2 }, target: { Booking: 4, ClientProfile: 2 } });
  const result = drill(env);

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /tables compared: 2/);
  assert.match(result.stdout, /RTO=[\d.]+s RPO=0 rows/);
  assert.match(result.calls, /CREATE DATABASE "fade_restore_drill"/);
  assert.match(result.calls, /DROP DATABASE IF EXISTS "fade_restore_drill"/);
  assert.equal(existsSync(join(env.root, 'counts', TARGET_DB, 'Booking')), true);
});

test('missing rows after the restore exit non-zero and name the table', () => {
  const env = harness({ source: { Booking: 4, ClientProfile: 2 }, target: { Booking: 3, ClientProfile: 2 } });
  const result = drill(env);

  assert.equal(result.status, 1);
  assert.match(result.stderr, /розбіжність рядків/);
  assert.match(result.stderr, /Booking: source=4 restored=3/);
  assert.match(result.stdout, /RTO=[\d.]+s RPO=1 rows/);
});

test('a failed restore exits non-zero and still drops the scratch database', () => {
  const env = harness({
    source: { Booking: 1 },
    target: { Booking: 1 },
    restoreExit: 1,
  });
  const result = drill(env);

  assert.equal(result.status, 1);
  assert.match(result.stderr, /pg_restore не відновив дамп/);
  assert.match(result.calls, /DROP DATABASE IF EXISTS "fade_restore_drill"/);
});

test('the drill refuses to restore over the source database', () => {
  const env = harness();
  const result = spawnSync('bash', [script], {
    encoding: 'utf8',
    env: {
      ...process.env,
      SOURCE_DSN,
      DRILL_TARGET_DB: 'drillsource',
      DRILL_PSQL: join(env.bin, 'psql'),
      DRILL_PG_DUMP: join(env.bin, 'pg_dump'),
      DRILL_PG_RESTORE: join(env.bin, 'pg_restore'),
    },
  });

  assert.equal(result.status, 1);
  assert.match(result.stderr, /мусить відрізнятися від джерела/);
});

test('a single-table restore compares only the requested table', () => {
  const env = harness({ source: { Booking: 4, ClientProfile: 2 }, target: { Booking: 4 } });
  const result = drill({ ...env, extra: { DRILL_TABLES: 'Booking' } });

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /tables compared: 1/);
  assert.doesNotMatch(result.calls, /ClientProfile/);
});

test('a single-table restore still fails when that table lost rows', () => {
  const env = harness({ source: { Booking: 4, ClientProfile: 2 }, target: { Booking: 1 } });
  const result = drill({ ...env, extra: { DRILL_TABLES: 'Booking' } });

  assert.equal(result.status, 1);
  assert.match(result.stderr, /Booking: source=4 restored=1/);
});

test('the production retention policy covers the 12-month AI-photo window (T-300)', () => {
  assert.deepEqual(retentionProblems(), []);
  assert.match(describeRetention(), /12m/);
  assert.equal(DEFAULT_RETENTION_POLICY.aiPhotoMonths, 12);
});

test('a shortened retention window fails the drill suite instead of silently dropping data', () => {
  assert.match(
    retentionProblems({ ...DEFAULT_RETENTION_POLICY, monthly: 3 }).join('\n'),
    /shorter than the 12-month AI-photo retention/
  );
  assert.match(
    retentionProblems({ ...DEFAULT_RETENTION_POLICY, rpoHours: 0 }).join('\n'),
    /rpoHours: must be a positive integer/
  );
  assert.match(
    retentionProblems({ ...DEFAULT_RETENTION_POLICY, weekly: 2 }).join('\n'),
    /cannot span a month/
  );
});
