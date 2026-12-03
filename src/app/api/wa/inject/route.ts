import { attachUserFromRequest, isStaff } from '@/lib/auth';
import { waInjectIncoming } from '@/lib/whatsapp-gateway';

export async function POST(req: Request) {
  const me = await attachUserFromRequest(req);
  if (!me) return Response.json({ error: 'Please sign in.' }, { status: 401 });
  if (!isStaff(me)) return Response.json({ error: 'WhatsApp is available to staff only.' }, { status: 403 });
  try {
    const body = await req.json();
    const phone = String(body?.phone || body?.to || '');
    const text = String(body?.text || body?.message || '');
    const pushName = body?.pushName || body?.name || undefined;
    if (!phone || !text) return Response.json({ error: 'phone and text are required.' }, { status: 400 });
    const msg = await waInjectIncoming(phone, text, pushName);
    return Response.json({ ok: true, message: msg });
  } catch (e: any) {
    return Response.json({ error: e?.message || 'Inject failed' }, { status: (e as any).status || 500 });
  }
}
