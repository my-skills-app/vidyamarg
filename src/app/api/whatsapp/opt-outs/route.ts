import { db } from '@/lib/db';
import { attachUserFromRequest, isStaff } from '@/lib/auth';
import { upsertRecord, phone10 } from '@/lib/crm';

async function listCollection() {
  const rows = await db.record.findMany({ where: { collection: 'wa_optouts', deleted: 0 }, orderBy: { seq: 'desc' } });
  return rows.map((r) => JSON.parse(r.data));
}

export async function GET(req: Request) {
  const me = await attachUserFromRequest(req);
  if (!me) return Response.json({ error: 'Please sign in.' }, { status: 401 });
  if (!isStaff(me)) return Response.json({ error: 'Staff only.' }, { status: 403 });
  return Response.json({ optOuts: await listCollection() });
}

export async function POST(req: Request) {
  const me = await attachUserFromRequest(req);
  if (!me) return Response.json({ error: 'Please sign in.' }, { status: 401 });
  if (!isStaff(me)) return Response.json({ error: 'Staff only.' }, { status: 403 });
  const { phone, studentName, reason } = await req.json();
  const key = phone10(phone);
  if (key.length < 10) return Response.json({ error: 'Valid phone is required' }, { status: 400 });
  const entry = { phone, studentName, reason, optedOutAt: new Date().toISOString() };
  const saved = await upsertRecord('wa_optouts', key, { ...entry, id: key });
  return Response.json({ status: 'success', entry: saved.data });
}
