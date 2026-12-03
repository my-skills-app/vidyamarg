import { attachUserFromRequest, isStaff } from '@/lib/auth';
import { waChats } from '@/lib/whatsapp-gateway';

export async function GET(req: Request) {
  const me = await attachUserFromRequest(req);
  if (!me) return Response.json({ error: 'Please sign in.' }, { status: 401 });
  if (!isStaff(me)) return Response.json({ error: 'WhatsApp is available to staff only.' }, { status: 403 });
  return Response.json({ chats: await waChats() });
}
