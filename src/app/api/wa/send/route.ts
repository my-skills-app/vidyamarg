import { attachUserFromRequest, isStaff } from '@/lib/auth';
import { waSend } from '@/lib/whatsapp-gateway';

export async function POST(req: Request) {
  const me = await attachUserFromRequest(req);
  if (!me) return Response.json({ error: 'Please sign in.' }, { status: 401 });
  if (!isStaff(me)) return Response.json({ error: 'WhatsApp is available to staff only.' }, { status: 403 });
  try {
    const body = await req.json();
    const msg = await waSend(String(body?.to || ''), String(body?.text || ''), me.name);
    return Response.json({ ok: true, message: msg });
  } catch (e: any) {
    return Response.json({ error: e?.message || 'WhatsApp gateway error' }, { status: (e as any).status || 500 });
  }
}
