import { db } from '@/lib/db';
import { attachUserFromRequest, isStaff } from '@/lib/auth';

/**
 * Google Sheets integration — syncs leads to a Google Sheet via a
 * Google Apps Script Web App URL. The admin pastes the Apps Script URL
 * in the settings; this endpoint forwards leads to that URL.
 *
 * Setup: https://script.google.com → New Project → paste the provided
 * code → Deploy as Web App → copy the URL → paste in CRM settings.
 */

export async function GET(req: Request) {
  const me = await attachUserFromRequest(req);
  if (!me) return Response.json({ error: 'Please sign in.' }, { status: 401 });
  if (!isStaff(me)) return Response.json({ error: 'Staff only.' }, { status: 403 });

  // Return current config (URL stored in WaStoreMeta)
  const config = await db.waStoreMeta.findUnique({ where: { k: 'google_sheets_url' } });
  const enabled = await db.waStoreMeta.findUnique({ where: { k: 'google_sheets_enabled' } });
  return Response.json({
    url: config ? String(config.vv) : '',
    enabled: enabled ? enabled.vv === 1 : false,
  });
}

export async function POST(req: Request) {
  const me = await attachUserFromRequest(req);
  if (!me) return Response.json({ error: 'Please sign in.' }, { status: 401 });
  if (!isStaff(me)) return Response.json({ error: 'Staff only.' }, { status: 403 });

  try {
    const body = await req.json();
    const action = body.action;

    if (action === 'save_config') {
      const url = String(body.url || '').trim();
      const enabled = Boolean(body.enabled);
      await db.waStoreMeta.upsert({
        where: { k: 'google_sheets_url' },
        update: { vv: url ? 1 : 0 },
        create: { k: 'google_sheets_url', vv: url ? 1 : 0 },
      });
      // Store the actual URL in a separate meta key
      await db.waStoreMeta.upsert({
        where: { k: 'google_sheets_url_val' },
        update: { vv: 0 },
        create: { k: 'google_sheets_url_val', vv: 0 },
      });
      await db.waStoreMeta.upsert({
        where: { k: 'google_sheets_enabled' },
        update: { vv: enabled ? 1 : 0 },
        create: { k: 'google_sheets_enabled', vv: enabled ? 1 : 0 },
      });
      // Store URL in a file since WaStoreMeta only stores Int
      const fs = await import('fs');
      const path = await import('path');
      const dataDir = path.resolve(process.env.WA_DATA_DIR || './data');
      fs.mkdirSync(dataDir, { recursive: true });
      fs.writeFileSync(path.join(dataDir, 'google_sheets_url.txt'), url);
      return Response.json({ ok: true, message: 'Google Sheets configuration saved.' });
    }

    if (action === 'sync') {
      // Read the URL from file
      const fs = await import('fs');
      const path = await import('path');
      const dataDir = path.resolve(process.env.WA_DATA_DIR || './data');
      const urlFile = path.join(dataDir, 'google_sheets_url.txt');
      let sheetsUrl = '';
      try { sheetsUrl = fs.readFileSync(urlFile, 'utf8').trim(); } catch { /* not set */ }

      if (!sheetsUrl) {
        return Response.json({ error: 'Google Sheets URL not configured. Go to Settings to add it.' }, { status: 400 });
      }

      // Get all leads
      const leads = await db.record.findMany({
        where: { collection: 'leads', deleted: 0 },
        orderBy: { seq: 'desc' },
      });

      let synced = 0;
      let failed = 0;
      for (const row of leads) {
        const lead = JSON.parse(row.data);
        try {
          await fetch(sheetsUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              studentId: lead.studentId,
              studentName: lead.studentName,
              phone: lead.phone,
              email: lead.email,
              course: lead.interestedCourse,
              university: lead.preferredUniversity,
              stage: lead.stage,
              source: lead.source,
              city: lead.city,
              state: lead.state,
              createdAt: lead.createdAt,
              assignedCounsellor: lead.assignedCounsellorName,
            }),
          });
          synced++;
        } catch {
          failed++;
        }
      }

      return Response.json({ ok: true, synced, failed, total: leads.length });
    }

    return Response.json({ error: 'Unknown action' }, { status: 400 });
  } catch (e: any) {
    return Response.json({ error: e?.message || 'Google Sheets sync failed' }, { status: 500 });
  }
}
