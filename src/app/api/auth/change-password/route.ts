import { db } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { attachUserFromRequest } from '@/lib/auth';

export async function POST(req: Request) {
  const u = await attachUserFromRequest(req);
  if (!u) return Response.json({ error: 'Please sign in.' }, { status: 401 });
  try {
    const body = await req.json();
    const current = String(body?.current || '');
    const next = String(body?.next || '');
    if (next.length < 8) return Response.json({ error: 'New password must be at least 8 characters.' }, { status: 400 });
    const row = await db.user.findUnique({ where: { id: u.id } });
    if (!row) return Response.json({ error: 'User not found.' }, { status: 404 });

    // First login after admin create/reset: session already proved the temp password.
    // Do not force them to re-type it (common lockout cause).
    if (!row.mustChange) {
      if (!current || !(await bcrypt.compare(current, row.passwordHash))) {
        return Response.json({ error: 'Current password is wrong.' }, { status: 400 });
      }
    } else if (current) {
      // If they do provide temp password, still validate it when present
      if (!(await bcrypt.compare(current, row.passwordHash))) {
        return Response.json({ error: 'Temporary password is wrong.' }, { status: 400 });
      }
    }

    await db.user.update({ where: { id: u.id }, data: { passwordHash: await bcrypt.hash(next, 10), mustChange: 0 } });
    return Response.json({ ok: true });
  } catch (e: any) {
    return Response.json({ error: e?.message }, { status: 500 });
  }
}
