import { attachUserFromRequest } from '@/lib/auth';
import { waConnect } from '@/lib/whatsapp-gateway';

export async function POST(req: Request) {
  const me = await attachUserFromRequest(req);
  if (!me || (me.role !== 'SUPER_ADMIN' && me.role !== 'ADMIN')) {
    return Response.json({ error: 'You do not have permission for this action.' }, { status: 403 });
  }
  try { return Response.json(await waConnect()); }
  catch (e: any) { return Response.json({ error: e?.message || 'WhatsApp gateway error' }, { status: (e as any).status || 500 }); }
}
