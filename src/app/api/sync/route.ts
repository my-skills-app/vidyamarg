import { db } from '@/lib/db';
import { attachUserFromRequest } from '@/lib/auth';
import { COLLECTIONS, canReadCollection, readFilter, type Collection } from '@/lib/crm';

export async function GET(req: Request) {
  const user = await attachUserFromRequest(req);
  if (!user) return Response.json({ error: 'Please sign in.' }, { status: 401 });
  try {
    const url = new URL(req.url);
    const since = Math.max(0, Number(url.searchParams.get('since') || 0));
    const limit = Math.min(Math.max(Number(url.searchParams.get('limit') || 2000), 100), 5000);

    const meta = await db.meta.findUnique({ where: { k: 'seq' } });
    const maxSeq = Number(meta?.v || 0);

    const out: Record<string, { id: string; data: any; deleted: boolean; seq: number }[]> = {};
    let pageEnd = Infinity;
    let limited = false;

    for (const c of COLLECTIONS) {
      if (!canReadCollection(user, c)) continue;
      const f = readFilter(user, c as Collection);
      const where: any = { collection: c, seq: { gt: BigInt(since) }, ...f.where };
      if (since === 0) where.deleted = 0;
      const rows = await db.record.findMany({ where, orderBy: { seq: 'asc' }, take: limit });
      out[c] = rows.map((r) => ({
        id: r.id,
        data: r.deleted ? null : JSON.parse(r.data),
        deleted: !!r.deleted,
        seq: Number(r.seq),
      }));
      if (rows.length === limit) {
        limited = true;
        pageEnd = Math.min(pageEnd, Number(rows[rows.length - 1].seq));
      }
    }

    if (limited) {
      for (const c of Object.keys(out)) out[c] = out[c].filter((r) => r.seq <= pageEnd);
    }
    return Response.json({ cursor: limited ? pageEnd : maxSeq, hasMore: limited, records: out });
  } catch (e: any) {
    return Response.json({ error: e?.message || 'Sync failed' }, { status: 500 });
  }
}
