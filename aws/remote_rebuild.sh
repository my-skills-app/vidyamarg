#!/usr/bin/env bash
set -euo pipefail

APP=/home/ubuntu/vidyamarg
DB="$APP/prisma/db/custom.db"

echo "== Disk =="
df -h /

echo "== DB before =="
BEFORE=$(md5sum "$DB" | awk '{print $1}')
echo "hash=$BEFORE size=$(stat -c%s "$DB")"

echo "== Preserve DB/env/data =="
rm -rf /tmp/vm-preserve
mkdir -p /tmp/vm-preserve
cp -a "$APP/.env" /tmp/vm-preserve/.env
cp -a "$APP/prisma/db" /tmp/vm-preserve/db
cp -a "$APP/data" /tmp/vm-preserve/data

echo "== Stop service =="
sudo systemctl stop vidyamarg || true

cd "$APP"

echo "== Install deps =="
npm install --legacy-peer-deps --no-audit --no-fund

echo "== Prisma generate (Linux engine) =="
npx prisma generate

echo "== Build standalone =="
npm run build

echo "== Restore live DB/env/data =="
cp -a /tmp/vm-preserve/.env "$APP/.env"
mkdir -p "$APP/prisma/db"
cp -a /tmp/vm-preserve/db/. "$APP/prisma/db/"
mkdir -p "$APP/data"
cp -a /tmp/vm-preserve/data/. "$APP/data/"

# Do not keep a stale DB inside standalone
rm -rf "$APP/.next/standalone/prisma/db" "$APP/.next/standalone/data" "$APP/.next/standalone/db" || true
rm -f "$APP/.next/standalone/.env" || true

AFTER=$(md5sum "$DB" | awk '{print $1}')
echo "DB after build hash=$AFTER"
if [ "$BEFORE" != "$AFTER" ]; then
  echo "WARNING: DB changed — restoring backup"
  cp -a /tmp/vm-preserve/db/. "$APP/prisma/db/"
fi

echo "== Start service =="
sudo systemctl start vidyamarg
sleep 4
sudo systemctl is-active vidyamarg
sudo systemctl status vidyamarg --no-pager -l | head -20

echo "== Health =="
for i in 1 2 3 4 5; do
  CODE=$(curl -sS -o /tmp/health.out -w "%{http_code}" http://127.0.0.1:3000/api/health || true)
  BODY=$(cat /tmp/health.out || true)
  echo "try $i: HTTP $CODE $BODY"
  echo "$BODY" | grep -q '"db":true' && break
  sleep 2
done

FINAL=$(md5sum "$DB" | awk '{print $1}')
echo "FINAL DB hash=$FINAL"
if [ "$BEFORE" != "$FINAL" ]; then
  echo "ERROR: DB hash mismatch" >&2
  exit 1
fi

df -h /
echo "DEPLOY_OK"
