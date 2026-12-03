import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { db } from '@/lib/db';
import { attachUserFromRequest } from '@/lib/auth';
import { getRecord, canWriteRecord } from '@/lib/crm';

const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), 'data', 'uploads'));
const ALLOWED_MIME: Record<string, string> = {
  'application/pdf': '.pdf', 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp',
  'application/msword': '.doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
};

export async function POST(req: Request) {
  const me = await attachUserFromRequest(req);
  if (!me) return Response.json({ error: 'Please sign in.' }, { status: 401 });
  try {
    const form = await req.formData();
    const file = form.get('file') as File | null;
    const leadId = String(form.get('leadId') || '');
    const docType = String(form.get('docType') || '');
    if (!file) return Response.json({ error: 'No file received.' }, { status: 400 });
    if (!ALLOWED_MIME[file.type]) return Response.json({ error: 'Only PDF, JPG, PNG, WEBP, DOC or DOCX files are allowed.' }, { status: 400 });
    if (file.size > 8 * 1024 * 1024) return Response.json({ error: 'File too large (max 8MB).' }, { status: 400 });
    const lead = await getRecord('leads', leadId);
    if (!lead) return Response.json({ error: 'Lead not found.' }, { status: 404 });
    const perm = canWriteRecord(me, 'leads', lead, lead);
    if (!perm.ok) return Response.json({ error: perm.reason || 'Not allowed.' }, { status: 403 });
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    const id = crypto.randomBytes(12).toString('hex');
    const ext = ALLOWED_MIME[file.type];
    const dest = path.join(UPLOAD_DIR, id + ext);
    const buf = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(dest, buf);
    await db.file.create({
      data: { id, leadId, docType: docType.slice(0, 80) || null, originalName: file.name.slice(0, 250), mime: file.type, size: file.size, path: dest, uploadedBy: me.id },
    });
    return Response.json({ ok: true, file: { id, url: `/api/files/${id}`, name: file.name, size: file.size, mime: file.type } });
  } catch (e: any) {
    return Response.json({ error: e?.message || 'Upload failed' }, { status: 500 });
  }
}
