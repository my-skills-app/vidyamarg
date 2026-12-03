import { attachUserFromRequest } from '@/lib/auth';
import { isCollection, canReadCollection, canWriteRecord, getRecord, upsertRecord, deleteRecord, mergeLead, isAdminRole, type Collection } from '@/lib/crm';
import { normalizePartnerId } from '@/utils/studentIdGenerator';

export async function POST(req: Request) {
  const user = await attachUserFromRequest(req);
  if (!user) return Response.json({ error: 'Please sign in.' }, { status: 401 });
  const body = await req.json();
  const changes: any[] = Array.isArray(body?.changes) ? body.changes.slice(0, 300) : [];
  const deletes: any[] = Array.isArray(body?.deletes) ? body.deletes.slice(0, 300) : [];
  const results: any[] = [];

  for (const ch of changes) {
    const { collection, id } = ch || {};
    try {
      if (!isCollection(collection) || !id || typeof ch.data !== 'object' || !ch.data) throw new Error('Bad change');
      if (!canReadCollection(user, collection as Collection)) throw new Error('Not allowed.');
      if (JSON.stringify(ch.data).length > 1_500_000) throw new Error('Record too large.');

      const existing = await getRecord(collection as Collection, id);
      let data = collection === 'centers' ? { ...ch.data } : { ...ch.data, id };

      if (collection === 'leads') {
        if (user.role === 'B2B_PARTNER') {
          // Always stamp canonical partner id so client filter + DB scope stay aligned
          data.partnerId = normalizePartnerId(user.partnerId);
          if (!data.source) data.source = 'B2B Partner';
          if (!data.channel) data.channel = 'P';
        }
        if (user.role === 'COUNSELLOR' && !existing && !data.assignedCounsellorId) {
          data.assignedCounsellorId = user.id;
          data.assignedCounsellorName = user.name;
        }
      }
      const perm = canWriteRecord(user, collection as Collection, existing, data);
      if (!perm.ok) throw new Error(perm.reason || 'Not allowed.');
      if (collection === 'leads') data = mergeLead(data, existing);
      const r = await upsertRecord(collection as Collection, id, data);
      results.push({ collection, id, ok: true, data: r.data, seq: r.seq });
    } catch (e: any) {
      results.push({ collection, id, ok: false, error: e?.message });
    }
  }

  for (const d of deletes) {
    const { collection, id } = d || {};
    try {
      if (!isCollection(collection) || !id) throw new Error('Bad delete');
      if (collection === 'leads' && !isAdminRole(user)) throw new Error('Only administrators can delete leads.');
      const existing = await getRecord(collection as Collection, id);
      if (!existing) {
        results.push({ collection, id, ok: true, deleted: true });
        continue;
      }
      const perm = canWriteRecord(user, collection as Collection, existing, existing);
      if (!perm.ok) throw new Error(perm.reason || 'Not allowed.');
      await deleteRecord(collection as Collection, id);
      results.push({ collection, id, ok: true, deleted: true });
    } catch (e: any) {
      results.push({ collection, id, ok: false, error: e?.message });
    }
  }

  return Response.json({ results });
}
