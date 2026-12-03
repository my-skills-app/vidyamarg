import { attachUserFromRequest } from '@/lib/auth';
import { waPair } from '@/lib/whatsapp-gateway';

export async function POST(req: Request) {
  const me = await attachUserFromRequest(req);
  if (!me || (me.role !== 'SUPER_ADMIN' && me.role !== 'ADMIN')) {
    return Response.json({ error: 'You do not have permission for this action.' }, { status: 403 });
  }
  try { const body = await req.json(); return Response.json(await waPair(String(body?.phone || ''))); }
  catch (e: any) { return Response.json({ error: e?.message || 'WhatsApp gateway error' }, { status: (e as any).status || 500 }); }
}
