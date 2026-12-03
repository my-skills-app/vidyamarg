import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { db } from './db';

export type Role = 'SUPER_ADMIN' | 'ADMIN' | 'COUNSELLOR' | 'B2B_PARTNER';
export const ROLES: Role[] = ['SUPER_ADMIN', 'ADMIN', 'COUNSELLOR', 'B2B_PARTNER'];

export interface AuthUser {
  id: string;
  email: string;
  role: Role;
  status: string;
  name: string;
  partnerId?: string;
  mustChange: boolean;
  data: Record<string, any>;
}

const COOKIE = 'vm_session';
const SESSION_DAYS = 7;

function sessionSecret(): string {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) return process.env.SESSION_SECRET;
  return 'vm-crm-fallback-session-secret-dev-only-2026';
}
const SECRET = sessionSecret();

const b64 = (s: Buffer | string) => Buffer.from(s).toString('base64url');
const hmac = (s: string) => crypto.createHmac('sha256', SECRET).update(s).digest('base64url');

export function signSession(userId: string): string {
  const body = b64(JSON.stringify({ u: userId, e: Date.now() + SESSION_DAYS * 86400000 }));
  return `${body}.${hmac(body)}`;
}

function verifySession(token: string | undefined): string | null {
  if (!token) return null;
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;
  const expect = hmac(body);
  const a = Buffer.from(sig);
  const b = Buffer.from(expect);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const p = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    return p.e > Date.now() ? String(p.u) : null;
  } catch { return null; }
}

export const SESSION_COOKIE = COOKIE;

export function readCookie(cookieHeader: string | null, name: string): string | undefined {
  if (!cookieHeader) return undefined;
  for (const part of cookieHeader.split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return undefined;
}

export function sessionCookieAttributes(token: string, secure: boolean, clear = false): string {
  const attrs = [`${COOKIE}=${clear ? '' : token}`, 'Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${clear ? 0 : SESSION_DAYS * 86400}`];
  if (secure) attrs.push('Secure');
  return attrs.join('; ');
}

export function isSecure(req: Request): boolean {
  return req.headers.get('x-forwarded-proto') === 'https';
}

export function parseUserRow(row: any): AuthUser {
  const data = typeof row.data === 'string' ? JSON.parse(row.data || '{}') : (row.data || {});
  return {
    id: row.id, email: row.email, role: row.role as Role, status: row.status,
    name: data.name || row.email, partnerId: data.partnerId, mustChange: !!row.mustChange,
    data: { ...data, id: row.id, email: row.email, role: row.role, status: row.status },
  };
}

export const publicUser = (u: AuthUser) => ({ ...u.data, mustChangePassword: u.mustChange });

export async function getUserById(id: string): Promise<AuthUser | null> {
  const row = await db.user.findUnique({ where: { id } });
  return row ? parseUserRow(row) : null;
}

export async function attachUserFromRequest(req: Request): Promise<AuthUser | null> {
  try {
    const uid = verifySession(readCookie(req.headers.get('cookie') || '', COOKIE));
    if (!uid) return null;
    const u = await getUserById(uid);
    if (u && u.status === 'Active') return u;
    return null;
  } catch { return null; }
}

export function unauthorized(message = 'Please sign in.'): Response {
  return Response.json({ error: message }, { status: 401 });
}
export function forbidden(message = 'You do not have permission for this action.'): Response {
  return Response.json({ error: message }, { status: 403 });
}

export const isAdmin = (u?: AuthUser | null) => !!u && (u.role === 'SUPER_ADMIN' || u.role === 'ADMIN');
export const isStaff = (u?: AuthUser | null) => !!u && u.role !== 'B2B_PARTNER';

export const validEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

export async function nextSeq(): Promise<number> {
  const meta = await db.meta.upsert({ where: { k: 'seq' }, update: { v: { increment: 1 } }, create: { k: 'seq', v: 1 } });
  return Number(meta.v);
}
export async function nextRr(): Promise<number> {
  const meta = await db.meta.upsert({ where: { k: 'rr' }, update: { v: { increment: 1 } }, create: { k: 'rr', v: 1 } });
  return Number(meta.v);
}
export async function countUsers(): Promise<number> { return await db.user.count(); }

export async function createUserRaw(user: Record<string, any>, password: string, mustChange = false): Promise<AuthUser> {
  const hash = await bcrypt.hash(password, 10);
  const id = user.id || `USR-${Date.now().toString(36).toUpperCase()}${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
  const email = String(user.email).trim().toLowerCase();
  const data: Record<string, any> = { ...user, id, email };
  delete data.password; delete data.mustChangePassword;
  const seq = await nextSeq();
  await db.user.create({ data: { id, email, role: data.role, status: data.status || 'Active', passwordHash: hash, mustChange: mustChange ? 1 : 0, data: JSON.stringify(data), seq: BigInt(seq) } });
  return (await getUserById(id))!;
}

export const SELF_EDITABLE = ['name', 'phone', 'avatar', 'whatsappSenderMode', 'whatsappNumber', 'whatsappDeviceName', 'whatsappQrLinked'];
