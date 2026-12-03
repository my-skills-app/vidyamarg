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

export async function POST(req: Request) {
  try {
    const expected = process.env.GOOGLE_ADS_SECRET_KEY || '';
    if (!expected) return Response.json({ error: 'GOOGLE_ADS_SECRET_KEY is not configured.' }, { status: 503 });
    const p = await req.json();
    const given = String(p.google_key || req.headers.get('x-google-key') || new URL(req.url).searchParams.get('key') || '');
    if (given !== expected) return Response.json({ error: 'Unauthorized. Invalid google_key.' }, { status: 401 });

    const leadId = String(p.lead_id || `gads_${Date.now()}`);
    const isTest = Boolean(p.is_test);
    const cols = p.user_column_data || [];
    const name = pick(cols, 'full_name') || `${pick(cols, 'first_name')} ${pick(cols, 'last_name')}`.trim() || 'Google Ads Lead';
    const phone = pick(cols, 'phone');

    await logEvent('Google Ads', leadId, isTest ? 'TEST' : 'RECEIVED', `lead ${leadId}`, p);
    if (isTest) return Response.json({ status: 'success', lead_id: leadId, test: true });

    if (phone10(phone).length < 10) {
      await db.eventLog.updateMany({ where: { provider: 'Google Ads', externalId: leadId }, data: { status: 'FAILED', summary: 'No valid phone number' } });
      return Response.json({ status: 'success', lead_id: leadId, skipped: 'no phone' });
    }
    const { lead, created } = await createLeadIfNew({
      studentName: name, phone, email: pick(cols, 'email'),
      source: 'Google Ads', provider: 'Google Ads',
      city: pick(cols, 'city'), externalId: leadId,
      utm: { utm_source: 'google', utm_medium: 'cpc', utm_campaign: clean(p.campaign_id || '') },
    });
    await db.eventLog.updateMany({ where: { provider: 'Google Ads', externalId: leadId }, data: { status: 'SUCCESS', summary: `${created ? 'New lead' : 'Repeat'}: ${name} (${lead.id})` } });
    return Response.json({ status: 'success', lead_id: leadId, crm_id: lead.id });
  } catch (e: any) {
    return Response.json({ error: e?.message || 'Google Ads webhook failed' }, { status: 500 });
  }
}
