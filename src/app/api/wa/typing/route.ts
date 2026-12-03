import { attachUserFromRequest, isStaff } from '@/lib/auth';
import { waSetTyping } from '@/lib/whatsapp-gateway';

export async function POST(req: Request) {
  const me = await attachUserFromRequest(req);
  if (!me) return Response.json({ error: 'Please sign in.' }, { status: 401 });
  if (!isStaff(me)) return Response.json({ error: 'Staff only.' }, { status: 403 });
  try {
    const body = await req.json();
    const phone = String(body?.phone || '');
    if (!phone) return Response.json({ error: 'phone is required.' }, { status: 400 });
    return Response.json(await waSetTyping(phone));
  } catch (e: any) {
    return Response.json({ error: e?.message || 'Typing failed' }, { status: 500 });
  }
}
