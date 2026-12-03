#!/usr/bin/env bash
set -euo pipefail
APP=/home/ubuntu/vidyamarg
mkdir -p "$APP/data" "$APP/.next/standalone/data"
cp -f "$APP/data/meta_sheet_config.json" "$APP/.next/standalone/data/meta_sheet_config.json" 2>/dev/null || true
# also copy if uploaded next to script
if [ -f /home/ubuntu/meta_sheet_config.json ]; then
  cp -f /home/ubuntu/meta_sheet_config.json "$APP/data/meta_sheet_config.json"
  cp -f /home/ubuntu/meta_sheet_config.json "$APP/.next/standalone/data/meta_sheet_config.json"
fi
SECRET=$(python3 - <<'PY'
import json
print(json.load(open('/home/ubuntu/vidyamarg/data/meta_sheet_config.json'))['cronSecret'])
PY
)
CRON_LINE="*/10 * * * * curl -fsS 'https://crm.vidyamarg.com/api/integrations/meta-sheet?secret=${SECRET}' >/tmp/meta-sheet-pull.log 2>&1"
(crontab -l 2>/dev/null | grep -v 'meta-sheet' || true; echo "$CRON_LINE") | crontab -
echo "CRON_SET secret=$SECRET"
crontab -l | grep meta-sheet || true
curl -fsS "https://crm.vidyamarg.com/api/integrations/meta-sheet?secret=${SECRET}"
echo
echo SETUP_OK
