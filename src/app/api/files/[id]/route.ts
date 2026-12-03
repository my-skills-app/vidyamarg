import fs from 'fs';
import path from 'path';
import { db } from '@/lib/db';
import { attachUserFromRequest } from '@/lib/auth';
import { canWriteRecord } from '@/lib/crm';

const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), 'data', 'uploads'));

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await attachUserFromRequest(req);
  if (!me) return Response.json({ error: 'Please sign in.' }, { status: 401 });
  try {
    const f = await db.file.findUnique({ where: { id } });
    if (!f) return Response.json({ error: 'File not found.' }, { status: 404 });
    const lead = await db.record.findUnique({ where: { collection_id: { collection: 'leads', id: f.leadId } } });
    if (!lead) return Response.json({ error: 'Lead not found.' }, { status: 404 });
    const leadData = JSON.parse(lead.data);
    const perm = canWriteRecord(me, 'leads', leadData, leadData);
    if (!perm.ok) return Response.json({ error: perm.reason || 'Not allowed.' }, { status: 403 });
    const resolved = path.resolve(f.path);
    if (!resolved.startsWith(UPLOAD_DIR) || !fs.existsSync(resolved)) return Response.json({ error: 'File missing on server.' }, { status: 404 });
    const buf = fs.readFileSync(resolved);
    return new Response(new Uint8Array(buf), {
      headers: { 'Content-Type': f.mime, 'X-Content-Type-Options': 'nosniff', 'Content-Disposition': `inline; filename="${encodeURIComponent(f.originalName)}"` },
    });
  } catch (e: any) {
    return Response.json({ error: e?.message }, { status: 500 });
  }
}
