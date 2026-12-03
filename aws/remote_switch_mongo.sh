#!/usr/bin/env bash
set -euo pipefail

APP=/home/ubuntu/vidyamarg
cd "$APP"
mkdir -p /home/ubuntu/backups
cp -a .env "/home/ubuntu/backups/env.before-mongo-switch.$(date -u +%Y%m%d-%H%M%S)" || true

node <<'NODE'
const fs = require('fs');
const url = 'mongodb+srv://thevidyamarg_db_user:9DFJBJvxTFayFl0j@cluster0.ip1qnrp.mongodb.net/vidyamarg?retryWrites=true&w=majority';
let text = fs.readFileSync('.env', 'utf8');
if (/^DATABASE_URL=/m.test(text)) {
  text = text.replace(/^DATABASE_URL=.*$/m, 'DATABASE_URL=' + url);
} else {
  text += '\nDATABASE_URL=' + url + '\n';
}
fs.writeFileSync('.env', text);
console.log('DATABASE_URL updated to MongoDB Atlas');
NODE

grep '^DATABASE_URL=' .env | sed -E 's#://([^:]+):([^@]+)@#://\1:***@#'

sudo systemctl stop vidyamarg || true

npx prisma generate
npx prisma db push

npm run build

rm -rf .next/standalone/prisma/db .next/standalone/data .next/standalone/db || true
rm -f .next/standalone/.env || true

sudo systemctl start vidyamarg
sleep 5
sudo systemctl is-active vidyamarg
curl -sS --max-time 30 http://127.0.0.1:3000/api/health || true
echo
echo "DEPLOY_OK"
