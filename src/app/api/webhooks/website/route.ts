import { db } from '@/lib/db';
import { createLeadIfNew, phone10 } from '@/lib/crm';

const hits = new Map<string, { n: number; start: number }>();
function limited(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const h = hits.get(key);
  if (!h || now - h.start > windowMs) { hits.set(key, { n: 1, start: now }); return false; }
  h.n += 1;
  return h.n > max;
}
const clean = (v: any, max = 200) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);

function applyCors(req: Request, res: Headers) {
  const allowed = (process.env.WEBSITE_ORIGIN || '').split(',').map((s) => s.trim()).filter(Boolean);
  const origin = req.headers.get('origin') || '';
  if (origin && allowed.includes(origin)) {
    res.set('Access-Control-Allow-Origin', origin);
    res.set('Vary', 'Origin');
    res.set('Access-Control-Allow-Headers', 'Content-Type, X-Api-Key');
    res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  }
}

async function logEvent(provider: string, externalId: string | null, status: string, summary: string, payload: any) {
  try {
    await db.eventLog.create({ data: { provider, externalId, status, summary: summary.slice(0, 250), payload: JSON.stringify(payload || {}).slice(0, 20000) } });
  } catch { /* ignore */ }
}

export async function OPTIONS(req: Request) {
  const headers = new Headers();
  applyCors(req, headers);
  return new Response(null, { status: 204, headers });
}

export async function POST(req: Request) {
  const headers = new Headers({ 'Content-Type': 'application/json' });
  applyCors(req, headers);
  try {
    const key = process.env.WEBSITE_WEBHOOK_KEY;
    if (key && req.headers.get('x-api-key') !== key) return Response.json({ error: 'Invalid API key.' }, { status: 401, headers });
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
    if (limited(`web|${ip}`, 30, 3600_000)) return Response.json({ error: 'Too many submissions. Try later.' }, { status: 429, headers });

    const b = await req.json();
    if (b.hp || b.website_url) return Response.json({ status: 'success' }, { headers });

    const name = clean(b.studentName || b.name);
    const phone = clean(b.phone || b.mobile, 20);
    if (!name || phone10(phone).length < 10) return Response.json({ error: 'Valid name and 10-digit phone are required.' }, { status: 400, headers });

    const { lead, created } = await createLeadIfNew({
      studentName: name, phone,
      email: clean(b.email),
      source: 'Website',
      provider: 'Website (vidyamarg.com)',
      interestedCourse: clean(b.course || b.interestedCourse) || undefined,
      preferredUniversity: clean(b.university || b.preferredUniversity) || undefined,
      city: clean(b.city), state: clean(b.state),
      qualification: clean(b.qualification),
      utm: { utm_source: clean(b.utm_source) || 'direct', utm_medium: clean(b.utm_medium) || 'website', utm_campaign: clean(b.utm_campaign) || '' },
      note: b.message ? `Website enquiry: ${clean(b.message, 500)}` : undefined,
    });
    await logEvent('Website', null, 'SUCCESS', `${created ? 'New lead' : 'Repeat enquiry'}: ${name} (${lead.id})`, { name, phone10: phone10(phone) });
    return Response.json({ status: 'success', leadId: lead.id, created, message: 'Enquiry received. Our counsellor will contact you shortly.' }, { headers });
  } catch (e: any) {
    return Response.json({ error: e?.message || 'Submission failed' }, { status: 500, headers });
  }
}
