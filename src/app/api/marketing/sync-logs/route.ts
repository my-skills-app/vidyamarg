import { db } from '@/lib/db';
import { attachUserFromRequest } from '@/lib/auth';

export async function GET(req: Request) {
  const me = await attachUserFromRequest(req);
  if (!me || (me.role !== 'SUPER_ADMIN' && me.role !== 'ADMIN')) {
    return Response.json({ error: 'You do not have permission for this action.' }, { status: 403 });
  }
  const rows = await db.eventLog.findMany({ orderBy: { id: 'desc' }, take: 100 });
  return Response.json({
    events: rows.map((r) => ({
      id: `EVT-${r.id}`, provider: r.provider,
      timestamp: new Date(r.createdAt).toISOString(),
      status: r.status, leadId: r.externalId, summary: r.summary,
    })),
  });
}
