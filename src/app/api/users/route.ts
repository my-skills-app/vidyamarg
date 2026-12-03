import { db } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { attachUserFromRequest, publicUser, validEmail, ROLES, createUserRaw, type Role } from '@/lib/auth';

export async function GET(req: Request) {
  const me = await attachUserFromRequest(req);
  if (!me) return Response.json({ error: 'Please sign in.' }, { status: 401 });
  const rows = await db.user.findMany({ orderBy: { createdAt: 'asc' } });
  let list = rows.map((r) => {
    const data = typeof r.data === 'string' ? JSON.parse(r.data || '{}') : (r.data || {});
    return { ...data, id: r.id, email: r.email, role: r.role, status: r.status, mustChangePassword: !!r.mustChange };
  });
  if (me.role === 'B2B_PARTNER') list = list.filter((u) => u.id === me.id);
  return Response.json({ users: list });
}

export async function POST(req: Request) {
  const me = await attachUserFromRequest(req);
  if (!me || (me.role !== 'SUPER_ADMIN' && me.role !== 'ADMIN')) {
    return Response.json({ error: 'You do not have permission for this action.' }, { status: 403 });
  }
  try {
    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();
    const role = body.role as Role;
    const password = String(body.password || '');
    if (!body.name || !validEmail(email)) return Response.json({ error: 'Name and a valid email are required.' }, { status: 400 });
    if (!ROLES.includes(role)) return Response.json({ error: 'Invalid role.' }, { status: 400 });
    if ((role === 'SUPER_ADMIN' || role === 'ADMIN') && me.role !== 'SUPER_ADMIN') {
      return Response.json({ error: 'Only a Super Admin can create admin accounts.' }, { status: 403 });
    }
    if (password.length < 8) return Response.json({ error: 'Password must be at least 8 characters.' }, { status: 400 });
    const exists = await db.user.findUnique({ where: { email } });
    if (exists) return Response.json({ error: 'A user with this email already exists.' }, { status: 409 });
    const { password: _p, ...rest } = body;
    const created = await createUserRaw({ ...rest, email, status: body.status || 'Active' }, password, true);
    return Response.json({ user: publicUser(created) });
  } catch (e: any) {
    return Response.json({ error: e?.message }, { status: 500 });
  }
}
