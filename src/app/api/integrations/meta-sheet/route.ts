import fs from 'fs';
import path from 'path';
import { attachUserFromRequest, isStaff } from '@/lib/auth';
import { fetchSheetCsv, pullMetaLeadsFromCsv, sheetCsvExportUrl } from '@/lib/metaSheetPull';

const DATA_DIR = () => path.resolve(process.env.WA_DATA_DIR || './data');
const CFG_FILE = () => path.join(DATA_DIR(), 'meta_sheet_config.json');

type MetaSheetConfig = {
  sheetUrl: string;
  enabled: boolean;
  cronSecret: string;
  lastPullAt?: string;
  lastResult?: any;
};

function readConfig(): MetaSheetConfig {
  try {
    const j = JSON.parse(fs.readFileSync(CFG_FILE(), 'utf8'));
    return {
      sheetUrl: String(j.sheetUrl || ''),
      enabled: Boolean(j.enabled),
      cronSecret: String(j.cronSecret || ''),
      lastPullAt: j.lastPullAt,
      lastResult: j.lastResult,
    };
  } catch {
    return { sheetUrl: '', enabled: false, cronSecret: '' };
  }
}

function writeConfig(cfg: MetaSheetConfig) {
  fs.mkdirSync(DATA_DIR(), { recursive: true });
  fs.writeFileSync(CFG_FILE(), JSON.stringify(cfg, null, 2));
}

async function runPull(cfg: MetaSheetConfig) {
  if (!cfg.sheetUrl) throw new Error('Sheet URL not configured.');
  const csv = await fetchSheetCsv(cfg.sheetUrl);
  const result = await pullMetaLeadsFromCsv(csv);
  const next = {
    ...cfg,
    lastPullAt: new Date().toISOString(),
    lastResult: result,
  };
  writeConfig(next);
  return result;
}

/**
 * Meta Google Sheet → CRM pull API
 *
 * Staff:
 *   GET  /api/integrations/meta-sheet
 *   POST { action: 'save_config', sheetUrl, enabled, cronSecret? }
 *   POST { action: 'pull' }
 *
 * Cron (no login):
 *   GET/POST /api/integrations/meta-sheet?secret=YOUR_SECRET
 *   Header: x-cron-secret: YOUR_SECRET
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const secret =
    url.searchParams.get('secret') ||
    req.headers.get('x-cron-secret') ||
    '';
  const cfg = readConfig();

  if (secret && cfg.cronSecret && secret === cfg.cronSecret) {
    if (!cfg.enabled) return Response.json({ error: 'Meta sheet pull is disabled.' }, { status: 400 });
    try {
      const result = await runPull(cfg);
      return Response.json({ ok: true, via: 'cron', result });
    } catch (e: any) {
      return Response.json({ error: e?.message || 'Pull failed' }, { status: 500 });
    }
  }

  const me = await attachUserFromRequest(req);
  if (!me) return Response.json({ error: 'Please sign in.' }, { status: 401 });
  if (!isStaff(me)) return Response.json({ error: 'Staff only.' }, { status: 403 });

  return Response.json({
    sheetUrl: cfg.sheetUrl,
    enabled: cfg.enabled,
    hasCronSecret: Boolean(cfg.cronSecret),
    csvExportUrl: cfg.sheetUrl ? sheetCsvExportUrl(cfg.sheetUrl) : null,
    lastPullAt: cfg.lastPullAt || null,
    lastResult: cfg.lastResult || null,
    howTo: {
      share: 'Google Sheet → Share → Anyone with the link → Viewer',
      pull: 'POST /api/integrations/meta-sheet { action: "pull" }',
      cron: 'GET /api/integrations/meta-sheet?secret=YOUR_SECRET every 5–15 min',
    },
  });
}

export async function POST(req: Request) {
  const url = new URL(req.url);
  const headerSecret = req.headers.get('x-cron-secret') || url.searchParams.get('secret') || '';
  let body: any = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  const cfg = readConfig();
  const secret = headerSecret || String(body.secret || '');
  if (secret && cfg.cronSecret && secret === cfg.cronSecret && (body.action === 'pull' || !body.action)) {
    if (!cfg.enabled) return Response.json({ error: 'Meta sheet pull is disabled.' }, { status: 400 });
    try {
      const result = await runPull(cfg);
      return Response.json({ ok: true, via: 'cron', result });
    } catch (e: any) {
      return Response.json({ error: e?.message || 'Pull failed' }, { status: 500 });
    }
  }

  const me = await attachUserFromRequest(req);
  if (!me) return Response.json({ error: 'Please sign in.' }, { status: 401 });
  if (!isStaff(me)) return Response.json({ error: 'Staff only.' }, { status: 403 });

  try {
    const action = String(body.action || '');

    if (action === 'save_config') {
      const next: MetaSheetConfig = {
        ...cfg,
        sheetUrl: String(body.sheetUrl || '').trim(),
        enabled: Boolean(body.enabled),
        cronSecret:
          body.cronSecret != null && String(body.cronSecret).trim()
            ? String(body.cronSecret).trim()
            : cfg.cronSecret || `vm_${Math.random().toString(36).slice(2, 12)}`,
      };
      if (next.sheetUrl && !sheetCsvExportUrl(next.sheetUrl)) {
        return Response.json({ error: 'Invalid Google Sheet URL.' }, { status: 400 });
      }
      writeConfig(next);
      return Response.json({
        ok: true,
        message: 'Meta sheet config saved.',
        cronSecret: next.cronSecret,
        csvExportUrl: next.sheetUrl ? sheetCsvExportUrl(next.sheetUrl) : null,
      });
    }

    if (action === 'pull') {
      const useCfg: MetaSheetConfig = {
        ...cfg,
        sheetUrl: String(body.sheetUrl || cfg.sheetUrl || '').trim() || cfg.sheetUrl,
        enabled: true,
      };
      if (!useCfg.sheetUrl) {
        return Response.json({ error: 'Paste Google Sheet URL first and Save.' }, { status: 400 });
      }
      const result = await runPull(useCfg);
      return Response.json({ ok: true, result });
    }

    return Response.json({ error: 'Unknown action. Use save_config or pull.' }, { status: 400 });
  } catch (e: any) {
    return Response.json({ error: e?.message || 'Meta sheet API failed' }, { status: 500 });
  }
}
