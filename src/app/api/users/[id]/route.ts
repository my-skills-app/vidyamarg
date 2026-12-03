import { db } from '@/lib/db';
import { attachUserFromRequest, parseUserRow, getUserById, validEmail, ROLES, nextSeq, SELF_EDITABLE, type Role } from '@/lib/auth';

function publicUserData(row: any) {
  const data = typeof row.data === 'string' ? JSON.parse(row.data || '{}') : (row.data || {});
  return { ...data, id: row.id, email: row.email, role: row.role, status: row.status, mustChangePassword: !!row.mustChange };
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await attachUserFromRequest(req);
  if (!me) return Response.json({ error: 'Please sign in.' }, { status: 401 });
  try {
    const target = await getUserById(id);
    if (!target) return Response.json({ error: 'User not found.' }, { status: 404 });
    const body = { ...(await req.json()) } as Record<string, any>;
    delete body.id;
    delete body.password;
    delete body.mustChangePassword;

    const isAdminMe = me.role === 'SUPER_ADMIN' || me.role === 'ADMIN';
    let patch: Record<string, any> = {};
    if (isAdminMe) {
      if ((target.role === 'SUPER_ADMIN' || target.role === 'ADMIN') && me.role !== 'SUPER_ADMIN' && me.id !== target.id) {
        return Response.json({ error: 'Only a Super Admin can edit admin accounts.' }, { status: 403 });
      }
      if (body.role && body.role !== target.role) {
        if (!ROLES.includes(body.role as Role)) return Response.json({ error: 'Invalid role.' }, { status: 400 });
        if ((body.role === 'SUPER_ADMIN' || body.role === 'ADMIN') && me.role !== 'SUPER_ADMIN') {
          return Response.json({ error: 'Only a Super Admin can grant admin roles.' }, { status: 403 });
        }
      }
      if (me.id === target.id && body.status && body.status !== 'Active') {
        return Response.json({ error: 'You cannot deactivate your own account.' }, { status: 400 });
      }
      patch = body;
    } else if (me.id === id) {
      for (const k of SELF_EDITABLE) if (k in body) patch[k] = body[k];
    } else {
      return Response.json({ error: 'You can only edit your own profile.' }, { status: 403 });
    }

    const data: Record<string, any> = { ...target.data, ...patch, id };
    const email = String(data.email || target.email).trim().toLowerCase();
    if (!validEmail(email)) return Response.json({ error: 'Invalid email.' }, { status: 400 });
    if (email !== target.email) {
      const dup = await db.user.findUnique({ where: { email } });
      if (dup && dup.id !== id) return Response.json({ error: 'Email already in use.' }, { status: 409 });
    }
    data.email = email;
    const seq = await nextSeq();
    await db.user.update({
      where: { id },
      data: { email, role: data.role || target.role, status: data.status || target.status, data: JSON.stringify(data), seq: BigInt(seq) },
    });
    const updated = await db.user.findUnique({ where: { id } });
    return Response.json({ user: publicUserData(updated) });
  } catch (e: any) {
    return Response.json({ error: e?.message }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await attachUserFromRequest(req);
  if (!me || (me.role !== 'SUPER_ADMIN' && me.role !== 'ADMIN')) {
    return Response.json({ error: 'You do not have permission for this action.' }, { status: 403 });
  }
  try {
    const target = await getUserById(id);
    if (!target) return Response.json({ error: 'User not found.' }, { status: 404 });
    if (target.id === me.id) return Response.json({ error: 'You cannot delete your own account.' }, { status: 400 });
    if ((target.role === 'SUPER_ADMIN' || target.role === 'ADMIN') && me.role !== 'SUPER_ADMIN') {
      return Response.json({ error: 'Only a Super Admin can delete admin accounts.' }, { status: 403 });
    }
    if (target.role === 'SUPER_ADMIN') {
      const c = await db.user.count({ where: { role: 'SUPER_ADMIN' } });
      if (c <= 1) return Response.json({ error: 'Cannot delete the last Super Admin.' }, { status: 400 });
    }
    await db.user.delete({ where: { id: target.id } });
    return Response.json({ ok: true });
  } catch (e: any) {
    return Response.json({ error: e?.message }, { status: 500 });
  }
}
