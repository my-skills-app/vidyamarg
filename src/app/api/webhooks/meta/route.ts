import crypto from 'crypto';
import { db } from '@/lib/db';
import { createLeadIfNew, phone10 } from '@/lib/crm';

const clean = (v: any, max = 200) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
function pick(fields: any[], ...names: string[]): string {
  for (const f of fields || []) {
    const n = String(f.name || f.column_id || '').toLowerCase();
    if (names.some((x) => n.includes(x))) {
      const v = Array.isArray(f.values) ? f.values[0] : f.string_value ?? f.value;
      if (v) return clean(v);
    }
  }
  return '';
}
async function logEvent(provider: string, externalId: string | null, status: string, summary: string, payload: any) {
  try { await db.eventLog.create({ data: { provider, externalId, status, summary: summary.slice(0, 250), payload: JSON.stringify(payload || {}).slice(0, 20000) } }); } catch { /* ignore */ }
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const expected = process.env.META_VERIFY_TOKEN || '';
  if (!expected) return Response.json({ error: 'META_VERIFY_TOKEN is not configured.' }, { status: 503 });
  if (url.searchParams.get('hub.mode') === 'subscribe' && url.searchParams.get('hub.verify_token') === expected) {
    return new Response(String(url.searchParams.get('hub.challenge') || ''), { status: 200, headers: { 'Content-Type': 'text/plain' } });
  }
  return Response.json({ error: 'Verification failed.' }, { status: 403 });
}

export async function POST(req: Request) {
  const secret = process.env.META_APP_SECRET;
  const raw = await req.text();
  if (secret) {
    const sig = String(req.headers.get('x-hub-signature-256') || '');
    const expect = 'sha256=' + crypto.createHmac('sha256', secret).update(raw).digest('hex');
    const a = Buffer.from(sig), b = Buffer.from(expect);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return Response.json({ error: 'Bad signature' }, { status: 401 });
  }
  const res = Response.json({ status: 'success', received: true });
  try {
    const body = JSON.parse(raw || '{}');
    for (const entry of body?.entry || []) {
      for (const ch of entry.changes || []) {
        if (ch.field !== 'leadgen') continue;
        const leadgenId = String(ch.value?.leadgen_id || '');
        if (!leadgenId) continue;
        await logEvent('Meta Ads', leadgenId, 'RECEIVED', `leadgen ${leadgenId}`, ch.value);
        const token = process.env.META_PAGE_ACCESS_TOKEN;
        if (!token) { await db.eventLog.updateMany({ where: { provider: 'Meta Ads', externalId: leadgenId }, data: { status: 'NEEDS_TOKEN', summary: 'META_PAGE_ACCESS_TOKEN not set' } }); continue; }
        try {
          const r = await fetch(`https://graph.facebook.com/v21.0/${encodeURIComponent(leadgenId)}?access_token=${encodeURIComponent(token)}`);
          const j: any = await r.json();
          if (!r.ok) throw new Error(j?.error?.message || `Graph API ${r.status}`);
          const f = j.field_data || [];
          const first = pick(f, 'first_name'), last = pick(f, 'last_name');
          const name = pick(f, 'full_name') || `${first} ${last}`.trim() || 'Meta Lead';
          const phone = pick(f, 'phone');
          if (phone10(phone).length < 10) throw new Error('Lead has no valid phone number');
          const { lead, created } = await createLeadIfNew({
            studentName: name, phone, email: pick(f, 'email'),
            source: 'Meta Ads', provider: 'Meta Lead Ads',
            city: pick(f, 'city'), state: pick(f, 'state'),
            interestedCourse: pick(f, 'course', 'program') || undefined,
            externalId: leadgenId,
            utm: { utm_source: 'meta', utm_medium: 'lead_ads', utm_campaign: clean(ch.value?.ad_id || ch.value?.form_id || '') },
          });
          await db.eventLog.updateMany({ where: { provider: 'Meta Ads', externalId: leadgenId }, data: { status: 'SUCCESS', summary: `${created ? 'New lead' : 'Repeat'}: ${name} (${lead.id})` } });
        } catch (e: any) {
          await db.eventLog.updateMany({ where: { provider: 'Meta Ads', externalId: leadgenId }, data: { status: 'FAILED', summary: clean(e.message, 240) } });
        }
      }
    }
  } catch (e) { console.error('[meta] processing error:', (e as Error).message); }
  return res;
}
