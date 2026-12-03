#!/usr/bin/env bash
set -euo pipefail

APP=/home/ubuntu/vidyamarg
DB="$APP/prisma/db/custom.db"
ARCHIVE=/home/ubuntu/deploy-update.tgz

echo "== DB before =="
BEFORE=$(md5sum "$DB" | awk '{print $1}')
echo "hash=$BEFORE size=$(stat -c%s "$DB")"

echo "== Stopping vidyamarg =="
sudo systemctl stop vidyamarg

echo "== Preserving .env, db, data =="
rm -rf /tmp/vm-preserve
mkdir -p /tmp/vm-preserve
cp -a "$APP/.env" /tmp/vm-preserve/.env
cp -a "$APP/prisma/db" /tmp/vm-preserve/db
cp -a "$APP/data" /tmp/vm-preserve/data

echo "== Extracting new code =="
tar -xzf "$ARCHIVE" -C "$APP"

echo "== Restoring preserved paths =="
cp -a /tmp/vm-preserve/.env "$APP/.env"
mkdir -p "$APP/prisma/db"
cp -a /tmp/vm-preserve/db/. "$APP/prisma/db/"
mkdir -p "$APP/data"
cp -a /tmp/vm-preserve/data/. "$APP/data/"

AFTER=$(md5sum "$DB" | awk '{print $1}')
echo "DB after extract hash=$AFTER size=$(stat -c%s "$DB")"
if [ "$BEFORE" != "$AFTER" ]; then
  echo "ERROR: DB changed during extract" >&2
  exit 1
fi

echo "== Installing dependencies =="
cd "$APP"
npm ci --legacy-peer-deps

echo "== Prisma generate only (no DB reset) =="
npx prisma generate

echo "== Building =="
npm run build

echo "== Ensure live DB still intact after build =="
AFTER_BUILD=$(md5sum "$DB" | awk '{print $1}')
echo "DB after build hash=$AFTER_BUILD size=$(stat -c%s "$DB")"
if [ "$BEFORE" != "$AFTER_BUILD" ]; then
  echo "WARNING: DB hash changed during build — restoring from preserve"
  cp -a /tmp/vm-preserve/db/. "$APP/prisma/db/"
fi

# Keep standalone from shipping a stale/local DB copy; point runtime at live absolute path via .env
mkdir -p "$APP/.next/standalone/prisma/db"
# Do NOT overwrite live DB; remove any copied DB inside standalone so accidental relative paths don't use stale file
rm -f "$APP/.next/standalone/prisma/db/custom.db" || true

echo "== Starting vidyamarg =="
sudo systemctl start vidyamarg
sleep 2
sudo systemctl is-active vidyamarg
sudo systemctl status vidyamarg --no-pager -l | head -25

FINAL=$(md5sum "$DB" | awk '{print $1}')
echo "FINAL DB hash=$FINAL"
if [ "$BEFORE" != "$FINAL" ]; then
  echo "ERROR: final DB hash mismatch" >&2
  exit 1
fi

echo "DEPLOY_OK"
