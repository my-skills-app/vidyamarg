import { attachUserFromRequest, publicUser } from '@/lib/auth';

export async function GET(req: Request) {
  const u = await attachUserFromRequest(req);
  if (!u) return Response.json({ error: 'Not signed in' }, { status: 401 });
  return Response.json({ user: publicUser(u) });
}
