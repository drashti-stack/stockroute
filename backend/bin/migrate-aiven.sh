#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
PASS="${DB_PASSWORD:-AVNS_4eybkOeAGxPNCDAT_tl}"
HOST="pg-266c8c06-drashtimandaviya2602-8e2c.i.aivencloud.com"
PORT="24062"
URI_BASE="postgres://avnadmin:${PASS}@${HOST}:${PORT}"

echo "→ Checking Aiven connection…"
docker run --rm postgres:16-alpine psql "${URI_BASE}/defaultdb?sslmode=require" -c "SELECT current_database(), now();"

echo "→ Ensuring database stockroute exists…"
EXISTS=$(docker run --rm postgres:16-alpine psql "${URI_BASE}/defaultdb?sslmode=require" -tAc "SELECT 1 FROM pg_database WHERE datname='stockroute'")
if [ "$EXISTS" != "1" ]; then
  docker run --rm postgres:16-alpine psql "${URI_BASE}/defaultdb?sslmode=require" -c "CREATE DATABASE stockroute;"
  echo "Created database stockroute"
else
  echo "Database stockroute already exists"
fi

echo "→ Building API image…"
docker build -t stockroute-api .

echo "→ Running migrations + seed on Aiven…"
docker run --rm --env-file .env.aiven stockroute-api php artisan migrate --force --seed
echo "✓ Done"
