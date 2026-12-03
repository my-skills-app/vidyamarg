import { db } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { attachUserFromRequest, getUserById } from '@/lib/auth';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await attachUserFromRequest(req);
  if (!me || (me.role !== 'SUPER_ADMIN' && me.role !== 'ADMIN')) {
    return Response.json({ error: 'You do not have permission for this action.' }, { status: 403 });
  }
  try {
    const body = await req.json();
    const password = String(body?.password || '');
    if (password.length < 8) return Response.json({ error: 'Password must be at least 8 characters.' }, { status: 400 });
    const target = await getUserById(id);
    if (!target) return Response.json({ error: 'User not found.' }, { status: 404 });
    if ((target.role === 'SUPER_ADMIN' || target.role === 'ADMIN') && me.role !== 'SUPER_ADMIN' && me.id !== target.id) {
      return Response.json({ error: 'Only a Super Admin can reset admin passwords.' }, { status: 403 });
    }
    await db.user.update({ where: { id: target.id }, data: { passwordHash: await bcrypt.hash(password, 10), mustChange: 1 } });
    return Response.json({ ok: true });
  } catch (e: any) {
    return Response.json({ error: e?.message }, { status: 500 });
  }
}
