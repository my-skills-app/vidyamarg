import { attachUserFromRequest, isStaff } from '@/lib/auth';
import { waGetPresence } from '@/lib/whatsapp-gateway';

export async function GET(req: Request) {
  const me = await attachUserFromRequest(req);
  if (!me) return Response.json({ error: 'Please sign in.' }, { status: 401 });
  if (!isStaff(me)) return Response.json({ error: 'Staff only.' }, { status: 403 });
  const url = new URL(req.url);
  const phone = url.searchParams.get('phone') || '';
  if (!phone) return Response.json({ error: 'phone is required.' }, { status: 400 });
  return Response.json(await waGetPresence(phone));
}
