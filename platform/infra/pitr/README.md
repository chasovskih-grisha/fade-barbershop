# PITR / restore drill (T-6008a)

`restore-drill.sh` is the check T-5010 promised and the repo did not have. It
dumps the local database from `infra/docker-compose.yml`, restores the dump into
a throwaway database, and compares the row count of every `public` table. It
exits non-zero on a missing table, a differing count, or a failed restore, and
prints the measured RTO and RPO.

`pitr-verification.sh` is **not** a substitute: it prints a hardcoded checksum
and an invented RPO without touching a database (the defect recorded in T-6008).

## Run

```bash
# against the local stack, with the Postgres client inside the container
DRILL_DOCKER_CONTAINER=fade-platform-postgres \
SOURCE_DSN='postgresql://barbershop:barbershop@127.0.0.1:5432/barbershop' \
  infra/pitr/restore-drill.sh

# against a database reachable with local psql/pg_dump/pg_restore
SOURCE_DSN='postgresql://barbershop:barbershop@127.0.0.1:15432/barbershop' \
  infra/pitr/restore-drill.sh
```

| Variable | Meaning |
| --- | --- |
| `SOURCE_DSN` | database to dump (default: local stack on `127.0.0.1:15432`) |
| `DRILL_TARGET_DB` | throwaway database name (default `fade_restore_drill`), dropped on exit |
| `DRILL_TABLES` | comma-separated subset instead of every `public` table |
| `DRILL_DOCKER_CONTAINER` | run `psql`/`pg_dump`/`pg_restore` inside this container |

The target database must differ from the source; the drill refuses otherwise.

## Measured run

`2026-11-29`, local stack (`fade-platform-postgres`, `postgres:16-alpine`),
source database `barbershop`, two consecutive runs:

| Run | Tables compared | RTO | RPO |
| --- | --- | --- | --- |
| 1 | 56 | 0.538 s | 0 rows |
| 2 | 56 | 0.510 s | 0 rows |

Both exited 0 and dropped `fade_restore_drill` afterwards. RTO covers
`pg_restore` only; `pg_dump` runs before it and is not part of the number.

## Test

```bash
node --test infra/pitr/restore-drill.test.mjs
```

The test replaces `psql`, `pg_dump` and `pg_restore` with stubs, so it needs no
database: it asserts the matching case exits 0 with `RPO=0`, a missing row exits
non-zero and names the table, a failed `pg_restore` exits non-zero and still
drops the scratch database, and a drill pointed at its own source is refused.
