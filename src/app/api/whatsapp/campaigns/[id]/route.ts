import { attachUserFromRequest, isStaff } from '@/lib/auth';
import { upsertRecord, getRecord } from '@/lib/crm';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await attachUserFromRequest(req);
  if (!me) return Response.json({ error: 'Please sign in.' }, { status: 401 });
  if (!isStaff(me)) return Response.json({ error: 'Staff only.' }, { status: 403 });
  const cur = await getRecord('wa_campaigns', id);
  if (!cur) return Response.json({ error: 'Campaign not found' }, { status: 404 });
  const body = await req.json();
  const saved = await upsertRecord('wa_campaigns', id, { ...cur, ...body, id });
  return Response.json({ status: 'success', campaign: saved.data });
}
