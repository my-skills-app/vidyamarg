import { attachUserFromRequest, isStaff } from '@/lib/auth';
import { waForceDemo } from '@/lib/whatsapp-gateway';

export async function POST(req: Request) {
  const me = await attachUserFromRequest(req);
  if (!me) return Response.json({ error: 'Please sign in.' }, { status: 401 });
  if (!isStaff(me)) return Response.json({ error: 'Staff only.' }, { status: 403 });
  return Response.json(await waForceDemo());
}
