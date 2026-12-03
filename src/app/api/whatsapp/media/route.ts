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
  return Response.json({ media: await listCollection('wa_media') });
}

export async function POST(req: Request) {
  const me = await attachUserFromRequest(req);
  if (!me) return Response.json({ error: 'Please sign in.' }, { status: 401 });
  if (!isStaff(me)) return Response.json({ error: 'Staff only.' }, { status: 403 });
  const m = await req.json();
  if (!m || !m.id) return Response.json({ error: 'Media payload invalid' }, { status: 400 });
  const saved = await upsertRecord('wa_media', String(m.id), { ...m, id: String(m.id) });
  return Response.json({ status: 'success', item: saved.data });
}
