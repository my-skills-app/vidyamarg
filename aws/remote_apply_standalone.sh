#!/usr/bin/env bash
set -euo pipefail

APP=/home/ubuntu/vidyamarg
DB="$APP/prisma/db/custom.db"
ARCHIVE=/home/ubuntu/standalone-deploy.tgz

echo "== DB before =="
BEFORE=$(md5sum "$DB" | awk '{print $1}')
echo "hash=$BEFORE size=$(stat -c%s "$DB")"
df -h /

echo "== Stop service =="
sudo systemctl stop vidyamarg || true

echo "== Preserve live DB/env/data =="
rm -rf /tmp/vm-preserve
mkdir -p /tmp/vm-preserve
cp -a "$APP/.env" /tmp/vm-preserve/.env
cp -a "$APP/prisma/db" /tmp/vm-preserve/db
cp -a "$APP/data" /tmp/vm-preserve/data

echo "== Replace standalone build =="
rm -rf "$APP/.next/standalone"
mkdir -p "$APP/.next"
tar -xzf "$ARCHIVE" -C "$APP/.next"

# Ensure no bundled DB sneaks in
rm -rf "$APP/.next/standalone/prisma/db" "$APP/.next/standalone/data" "$APP/.next/standalone/db" || true
rm -f "$APP/.next/standalone/.env" || true

echo "== Restore live paths =="
cp -a /tmp/vm-preserve/.env "$APP/.env"
mkdir -p "$APP/prisma/db"
cp -a /tmp/vm-preserve/db/. "$APP/prisma/db/"
mkdir -p "$APP/data"
cp -a /tmp/vm-preserve/data/. "$APP/data/"

# Copy .env into standalone only if needed for relative reads; systemd already uses EnvironmentFile
# Keep absolute DATABASE_URL pointing at live DB

AFTER=$(md5sum "$DB" | awk '{print $1}')
echo "DB after hash=$AFTER size=$(stat -c%s "$DB")"
if [ "$BEFORE" != "$AFTER" ]; then
  echo "ERROR: DB changed" >&2
  exit 1
fi

echo "== Start service =="
sudo systemctl start vidyamarg
sleep 3
sudo systemctl is-active vidyamarg
sudo systemctl status vidyamarg --no-pager -l | head -30

# Health check
sleep 2
curl -sS -o /tmp/health.out -w "%{http_code}" http://127.0.0.1:3000/api/health || true
echo
head -c 300 /tmp/health.out || true
echo

FINAL=$(md5sum "$DB" | awk '{print $1}')
echo "FINAL DB hash=$FINAL"
if [ "$BEFORE" != "$FINAL" ]; then
  echo "ERROR: final DB mismatch" >&2
  exit 1
fi

df -h /
echo "DEPLOY_OK"
