import { attachUserFromRequest, isStaff } from '@/lib/auth';
import { waEditMessage } from '@/lib/whatsapp-gateway';

export async function POST(req: Request) {
  const me = await attachUserFromRequest(req);
  if (!me) return Response.json({ error: 'Please sign in.' }, { status: 401 });
  if (!isStaff(me)) return Response.json({ error: 'Staff only.' }, { status: 403 });
  try {
    const body = await req.json();
    const id = String(body?.id || '');
    const text = String(body?.text || '');
    if (!id || !text) return Response.json({ error: 'id and text are required.' }, { status: 400 });
    const msg = await waEditMessage(id, text);
    return Response.json({ ok: true, message: msg });
  } catch (e: any) {
    return Response.json({ error: e?.message || 'Edit failed' }, { status: (e as any).status || 500 });
  }
}
