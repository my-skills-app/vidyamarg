import { attachUserFromRequest, isStaff } from '@/lib/auth';
import { waDeleteMessage } from '@/lib/whatsapp-gateway';

export async function POST(req: Request) {
  const me = await attachUserFromRequest(req);
  if (!me) return Response.json({ error: 'Please sign in.' }, { status: 401 });
  if (!isStaff(me)) return Response.json({ error: 'Staff only.' }, { status: 403 });
  try {
    const body = await req.json();
    const id = String(body?.id || '');
    if (!id) return Response.json({ error: 'id is required.' }, { status: 400 });
    const scope = body?.scope === 'me' ? 'me' : 'everyone';
    const leadId = body?.leadId ? String(body.leadId) : undefined;
    const res = await waDeleteMessage(id, { scope, leadId });
    return Response.json(res);
  } catch (e: any) {
    return Response.json({ error: e?.message || 'Delete failed' }, { status: (e as any).status || 500 });
  }
}
