#!/usr/bin/env bash
set -euo pipefail

APP=/home/ubuntu/vidyamarg
DB="$APP/prisma/db/custom.db"
BEFORE=$(md5sum "$DB" | awk '{print $1}')
echo "DB before=$BEFORE"

sudo systemctl stop vidyamarg || true
cd "$APP"

# Keep live DB safe around build
cp -a "$DB" /tmp/custom.db.preserve

npm run build

# Restore DB if anything touched it
cp -a /tmp/custom.db.preserve "$DB"
rm -rf "$APP/.next/standalone/prisma/db" "$APP/.next/standalone/data" "$APP/.next/standalone/db" || true
rm -f "$APP/.next/standalone/.env" || true

sudo systemctl start vidyamarg
sleep 3
sudo systemctl is-active vidyamarg
curl -sS http://127.0.0.1:3000/api/health || true
echo
AFTER=$(md5sum "$DB" | awk '{print $1}')
echo "DB after=$AFTER"
[ "$BEFORE" = "$AFTER" ] || { echo "ERROR: DB changed"; exit 1; }
echo "DEPLOY_OK"
