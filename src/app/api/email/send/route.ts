import { attachUserFromRequest, isStaff } from '@/lib/auth';
import { getRecord, canWriteRecord, mutateLead } from '@/lib/crm';

const smtpConfigured = () => !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
let transporterPromise: Promise<any> | null = null;
async function getTransporter() {
  if (!transporterPromise) {
    transporterPromise = import('nodemailer').then(({ default: nodemailer }) => {
      const port = Number(process.env.SMTP_PORT || 465);
      return nodemailer.createTransport({
        host: process.env.SMTP_HOST, port,
        secure: String(process.env.SMTP_SECURE ?? port === 465) === 'true',
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      });
    });
  }
  return transporterPromise;
}

export async function POST(req: Request) {
  const me = await attachUserFromRequest(req);
  if (!me) return Response.json({ error: 'Please sign in.' }, { status: 401 });
  if (!isStaff(me)) return Response.json({ error: 'Staff only.' }, { status: 403 });
  if (!smtpConfigured()) return Response.json({ error: 'Email is not configured. Set SMTP_HOST, SMTP_USER, SMTP_PASS on the server.' }, { status: 503 });
  try {
    const body = await req.json();
    const { leadId, subject, body: text } = body || {};
    const lead = await getRecord('leads', String(leadId || ''));
    if (!lead) return Response.json({ error: 'Lead not found.' }, { status: 404 });
    const perm = canWriteRecord(me, 'leads', lead, lead);
    if (!perm.ok) return Response.json({ error: perm.reason || 'Not allowed.' }, { status: 403 });
    const to = String(body?.to || lead.email || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return Response.json({ error: 'This student has no valid email address.' }, { status: 400 });
    if (!subject || !text) return Response.json({ error: 'Subject and message are required.' }, { status: 400 });
    const from = process.env.SMTP_FROM || process.env.SMTP_USER!;
    const transporter = await getTransporter();
    const info = await transporter.sendMail({
      from: `"${process.env.SMTP_FROM_NAME || 'Vidya Marg'}" <${from}>`,
      to, subject: String(subject).slice(0, 200),
      text: String(text),
      html: `<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.5;white-space:pre-wrap">${escapeHtml(String(text))}</div>`,
      replyTo: me.email,
    });
    const record = {
      id: `EM-${Date.now()}`,
      timestamp: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
      subject: String(subject).slice(0, 200),
      sender: `${me.name} <${from}>`, recipient: to, body: String(text),
    };
    await mutateLead(String(leadId), (l) => ({
      ...l,
      emails: [...(l.emails || []), record],
      activities: [{ id: `ACT-${record.id}`, timestamp: record.timestamp, type: 'email', title: `Email sent: ${record.subject}`, description: `To ${to}`, performedBy: me.name, role: me.role }, ...(l.activities || [])],
    }));
    return Response.json({ ok: true, messageId: info.messageId, email: record });
  } catch (e: any) {
    return Response.json({ error: e?.message || 'Email failed' }, { status: 500 });
  }
}
