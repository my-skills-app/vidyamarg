import { db } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { publicUser, parseUserRow, signSession, sessionCookieAttributes, isSecure } from '@/lib/auth';
import { normalizePartnerId } from '@/utils/studentIdGenerator';

const loginFails = new Map<string, { n: number; first: number }>();

function normalizePhone(p: string): string {
  return String(p || '').replace(/\D/g, '').slice(-10);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const identifier = String(body?.email || body?.identifier || '').trim();
    const password = String(body?.password || '');

    if (!identifier || !password) {
      return Response.json({ error: 'Identifier and password are required.' }, { status: 400 });
    }

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
    const key = `${ip}|${identifier.toLowerCase()}`;
    const rec = loginFails.get(key);
    if (rec && Date.now() - rec.first < 15 * 60 * 1000 && rec.n >= 8) {
      return Response.json({ error: 'Too many failed attempts. Try again in 15 minutes.' }, { status: 429 });
    }

    let row = await db.user.findUnique({ where: { email: identifier.toLowerCase() } });

    if (!row) {
      const allUsers = await db.user.findMany();
      const phoneDigits = normalizePhone(identifier);
      const idUpper = identifier.toUpperCase();
      const idLower = identifier.toLowerCase();
      const partnerNorm = normalizePartnerId(identifier);

      row = allUsers.find((u) => {
        if (u.id.toUpperCase() === idUpper) return true;
        try {
          const data = JSON.parse(u.data || '{}');
          // Login Username set in Users / Partner master
          if (data.username && String(data.username).toLowerCase() === idLower) return true;
          if (phoneDigits.length >= 10 && normalizePhone(data.phone || '') === phoneDigits) return true;
          if (data.partnerId) {
            if (String(data.partnerId).toUpperCase() === idUpper) return true;
            if (normalizePartnerId(data.partnerId) === partnerNorm) return true;
          }
          if (data.assignedCenterCode && String(data.assignedCenterCode).toUpperCase() === idUpper) return true;
        } catch { /* ignore */ }
        return false;
      }) || null;
    }

    const ok = row ? await bcrypt.compare(password, row.passwordHash) : false;
    if (!row || !ok) {
      const now = Date.now();
      if (!rec || now - rec.first > 15 * 60 * 1000) loginFails.set(key, { n: 1, first: now });
      else rec.n += 1;
      return Response.json({ error: 'Wrong identifier or password.' }, { status: 401 });
    }
    if (row.status !== 'Active') return Response.json({ error: 'This account is not active. Contact the administrator.' }, { status: 403 });
    loginFails.delete(key);
    const token = signSession(row.id);
    const secure = isSecure(req);
    const headers = new Headers({ 'Content-Type': 'application/json' });
    headers.append('Set-Cookie', sessionCookieAttributes(token, secure));
    return Response.json({ user: publicUser(parseUserRow(row)) }, { headers });
  } catch (e: any) {
    return Response.json({ error: e?.message || 'Login failed' }, { status: 500 });
  }
}
