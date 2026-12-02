#!/usr/bin/env bash
# T-6008a: справжній drill відновлення Postgres на локальному стеку.
# Документ T-5010 обіцяв перевірку, якої не було: infra/pitr/pitr-verification.sh
# друкує заздалегідь задані «PASSED» і вигадані RTO/RPO. Цей скрипт натомість
# знімає дамп справжньої бази, відновлює його в чисту базу-чернетку, порівнює
# кількість рядків у кожній таблиці й виходить з нулем лише за повного збігу.
#
# Usage:
#   infra/pitr/restore-drill.sh [--help]
#
# Env:
#   SOURCE_DSN              DSN бази-джерела (default: локальний стек)
#   DRILL_TARGET_DB         ім'я бази-чернетки (default: fade_restore_drill)
#   DRILL_TABLES            список таблиць через кому (default: усі public)
#   DRILL_DOCKER_CONTAINER  виконувати psql/pg_dump/pg_restore всередині контейнера
#   DRILL_PSQL / DRILL_PG_DUMP / DRILL_PG_RESTORE  перевизначити клієнти (для тестів)
#
# Exit: 0 — відновлення збігається рядок у рядок; 1 — розбіжність або збій.

set -euo pipefail

usage() {
  sed -n '2,20p' "$0" | sed 's/^# \{0,1\}//'
}

if [ "${1:-}" = "--help" ] || [ "${1:-}" = "-h" ]; then
  usage
  exit 0
fi

SOURCE_DSN=${SOURCE_DSN:-postgresql://barbershop:barbershop@127.0.0.1:15432/barbershop}
TARGET_DB=${DRILL_TARGET_DB:-fade_restore_drill}
DRILL_TABLES=${DRILL_TABLES:-}
CONTAINER=${DRILL_DOCKER_CONTAINER:-}

PSQL=${DRILL_PSQL:-psql}
PG_DUMP=${DRILL_PG_DUMP:-pg_dump}
PG_RESTORE=${DRILL_PG_RESTORE:-pg_restore}

log() { printf '%s\n' "$*" >&2; }

# Мілісекунди: RTO у цілих секундах нічого не доводить на малій базі.
now_ms() {
  if command -v python3 >/dev/null 2>&1; then
    python3 -c 'import time; print(int(time.time() * 1000))'
  elif command -v node >/dev/null 2>&1; then
    node -e 'console.log(Date.now())'
  else
    echo $(($(date +%s) * 1000))
  fi
}

# Клієнти або локальні, або всередині контейнера локального стеку.
run() {
  if [ -n "$CONTAINER" ]; then
    docker exec -i "$CONTAINER" "$@"
  else
    "$@"
  fi
}

# Ім'я бази-джерела потрібне, щоб побудувати DSN чернетки й не зачепити оригінал.
source_db=${SOURCE_DSN##*/}
source_db=${source_db%%\?*}
if [ -z "$source_db" ] || [ "$source_db" = "$SOURCE_DSN" ]; then
  log "restore-drill: SOURCE_DSN не містить імені бази: $SOURCE_DSN"
  exit 1
fi

if [ "$TARGET_DB" = "$source_db" ]; then
  log "restore-drill: цільова база мусить відрізнятися від джерела ($source_db)"
  exit 1
fi

target_dsn=${SOURCE_DSN%/*}/$TARGET_DB
# У режимі контейнера шлях мусить існувати всередині нього, не на хості.
if [ -n "$CONTAINER" ]; then
  dump_path=/tmp/restore-drill-$$.dump
else
  dump_path=${TMPDIR:-/tmp}/restore-drill-$$.dump
fi
scratch_created=0

cleanup() {
  local code=$?
  if [ -n "$CONTAINER" ]; then
    docker exec -i "$CONTAINER" rm -f "$dump_path" >/dev/null 2>&1 || true
  else
    rm -f "$dump_path" 2>/dev/null || true
  fi
  if [ "$scratch_created" = "1" ]; then
    # Чернетка на тому ж сервері, що й джерело, тож drop іде через нього.
    run "$PSQL" --dbname "$SOURCE_DSN" \
      -c "DROP DATABASE IF EXISTS \"$TARGET_DB\"" >/dev/null 2>&1 || true
    log "restore-drill: чернетку $TARGET_DB прибрано"
  fi
  exit "$code"
}
trap cleanup EXIT INT TERM

log "restore-drill: джерело $source_db → чернетка $TARGET_DB"

# 1. Бекап.
log "restore-drill: pg_dump"
if ! run "$PG_DUMP" --format=custom --file="$dump_path" "$SOURCE_DSN"; then
  log "restore-drill: FAIL — pg_dump не створив дамп"
  exit 1
fi
# 2. Чиста база-чернетка.
log "restore-drill: CREATE DATABASE $TARGET_DB"
run "$PSQL" --dbname "$SOURCE_DSN" -c "DROP DATABASE IF EXISTS \"$TARGET_DB\"" >/dev/null
run "$PSQL" --dbname "$SOURCE_DSN" -c "CREATE DATABASE \"$TARGET_DB\"" >/dev/null
scratch_created=1

# 3. Відновлення (RTO міряємо від створення чернетки до кінця pg_restore).
restore_start=$(now_ms)
log "restore-drill: pg_restore"
if ! run "$PG_RESTORE" --dbname "$target_dsn" --no-owner --no-privileges "$dump_path"; then
  log "restore-drill: FAIL — pg_restore не відновив дамп у $TARGET_DB"
  exit 1
fi
rto_ms=$(( $(now_ms) - restore_start ))
rto=$(awk -v ms="$rto_ms" 'BEGIN { printf "%.3f", ms / 1000 }')

# 4. Порівняння рядків.
if [ -n "$DRILL_TABLES" ]; then
  tables=$(printf '%s' "$DRILL_TABLES" | tr ',' '\n')
else
  tables=$(run "$PSQL" --dbname "$SOURCE_DSN" -tAc \
    "select tablename from pg_tables where schemaname='public' order by 1")
fi
if [ -z "$tables" ]; then
  log "restore-drill: FAIL — у джерелі немає жодної таблиці"
  exit 1
fi

rpo=0
compared=0
mismatches=''
for table in $tables; do
  table=$(printf '%s' "$table" | tr -d '\r')
  [ -z "$table" ] && continue
  query="select count(*) from \"$table\""
  src=$(run "$PSQL" --dbname "$SOURCE_DSN" -tAc "$query" 2>/dev/null || echo missing)
  dst=$(run "$PSQL" --dbname "$target_dsn" -tAc "$query" 2>/dev/null || echo missing)
  compared=$((compared + 1))
  if [ "$src" = "$dst" ]; then
    continue
  fi
  if [ "$src" = "missing" ] || [ "$dst" = "missing" ]; then
    mismatches="$mismatches
  $table: source=$src restored=$dst"
    rpo=$((rpo + 1))
    continue
  fi
  delta=$((src - dst))
  [ "$delta" -lt 0 ] && delta=$((-delta))
  rpo=$((rpo + delta))
  mismatches="$mismatches
  $table: source=$src restored=$dst"
done

printf 'tables compared: %s\n' "$compared"
printf 'RTO=%ss RPO=%s rows\n' "$rto" "$rpo"

if [ "$rpo" -ne 0 ]; then
  printf 'restore-drill: FAIL — розбіжність рядків:%s\n' "$mismatches" >&2
  exit 1
fi

log "restore-drill: OK — відновлення збігається з джерелом"
