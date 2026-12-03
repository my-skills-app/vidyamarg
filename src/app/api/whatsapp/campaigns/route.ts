import { db } from '@/lib/db';
import { attachUserFromRequest, isStaff } from '@/lib/auth';
import { upsertRecord, type Collection } from '@/lib/crm';

async function listCollection(c: Collection) {
  const rows = await db.record.findMany({ where: { collection: c, deleted: 0 }, orderBy: { seq: 'desc' } });
  return rows.map((r) => JSON.parse(r.data));
}

export async function GET(req: Request) {
  const me = await attachUserFromRequest(req);
  if (!me) return Response.json({ error: 'Please sign in.' }, { status: 401 });
  if (!isStaff(me)) return Response.json({ error: 'Staff only.' }, { status: 403 });
  return Response.json({ campaigns: await listCollection('wa_campaigns') });
}

export async function POST(req: Request) {
  const me = await attachUserFromRequest(req);
  if (!me) return Response.json({ error: 'Please sign in.' }, { status: 401 });
  if (!isStaff(me)) return Response.json({ error: 'Staff only.' }, { status: 403 });
  const c = await req.json();
  if (!c || !c.name || !c.id) return Response.json({ error: 'Campaign payload invalid' }, { status: 400 });
  const saved = await upsertRecord('wa_campaigns', String(c.id), { ...c, id: String(c.id) });
  return Response.json({ status: 'success', campaign: saved.data });
}
