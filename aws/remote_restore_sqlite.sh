#!/usr/bin/env bash
set -euo pipefail
APP=/home/ubuntu/vidyamarg
cd "$APP"
mkdir -p /home/ubuntu/backups

# Restore pre-mongo env if present
LATEST=$(ls -1t /home/ubuntu/backups/env.pre-mongo.* 2>/dev/null | head -1 || true)
if [ -n "${LATEST:-}" ]; then
  cp -a "$LATEST" .env
  echo "Restored env from $LATEST"
else
  node -e 'const fs=require("fs"); let t=fs.readFileSync(".env","utf8"); t=t.replace(/^DATABASE_URL=.*$/m,"DATABASE_URL=file:/home/ubuntu/vidyamarg/prisma/db/custom.db"); fs.writeFileSync(".env",t);'
fi

grep '^DATABASE_URL=' .env

sudo systemctl stop vidyamarg || true
# schema.prisma will be overwritten by scp from this deploy pack
npx prisma generate
npm run build
rm -rf .next/standalone/prisma/db .next/standalone/data .next/standalone/db || true
rm -f .next/standalone/.env || true
sudo systemctl start vidyamarg
sleep 3
sudo systemctl is-active vidyamarg
curl -sS --max-time 20 http://127.0.0.1:3000/api/health || true
echo
echo RESTORE_OK
