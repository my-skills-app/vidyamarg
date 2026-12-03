import { sessionCookieAttributes, isSecure } from '@/lib/auth';

export async function POST(req: Request) {
  const secure = isSecure(req);
  const headers = new Headers({ 'Content-Type': 'application/json' });
  headers.append('Set-Cookie', sessionCookieAttributes('', secure, true));
  return Response.json({ ok: true }, { headers });
}
