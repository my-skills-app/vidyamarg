import { attachUserFromRequest } from '@/lib/auth';
const smtpConfigured = () => !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

export async function GET(req: Request) {
  const me = await attachUserFromRequest(req);
  if (!me) return Response.json({ error: 'Please sign in.' }, { status: 401 });
  return Response.json({ configured: smtpConfigured(), from: process.env.SMTP_FROM || process.env.SMTP_USER || '' });
}
