import { attachUserFromRequest } from '@/lib/auth';
import { waLogout } from '@/lib/whatsapp-gateway';

export async function POST(req: Request) {
  const me = await attachUserFromRequest(req);
  if (!me || (me.role !== 'SUPER_ADMIN' && me.role !== 'ADMIN')) {
    return Response.json({ error: 'You do not have permission for this action.' }, { status: 403 });
  }
  return Response.json(await waLogout());
}
