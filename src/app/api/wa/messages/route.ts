import { attachUserFromRequest, isStaff } from '@/lib/auth';
import { waMessages } from '@/lib/whatsapp-gateway';

export async function GET(req: Request) {
  const me = await attachUserFromRequest(req);
  if (!me) return Response.json({ error: 'Please sign in.' }, { status: 401 });
  if (!isStaff(me)) return Response.json({ error: 'WhatsApp is available to staff only.' }, { status: 403 });
  const url = new URL(req.url);
  const chatKey = url.searchParams.get('chatKey') || '';
  const since = Number(url.searchParams.get('since') || 0);
  const offsetRaw = url.searchParams.get('offset');
  const limitRaw = url.searchParams.get('limit');
  const poll = url.searchParams.get('poll') === '1';
  const offset = offsetRaw != null && offsetRaw !== '' ? Number(offsetRaw) : undefined;
  const limit = limitRaw != null && limitRaw !== '' ? Number(limitRaw) : undefined;
  if (!chatKey) return Response.json({ messages: [], hasMore: false });
  const result = await waMessages(chatKey, {
    since: Number.isFinite(since) ? since : 0,
    offset: offset != null && Number.isFinite(offset) ? offset : undefined,
    limit: limit != null && Number.isFinite(limit) ? limit : undefined,
    poll: poll || (since > 0 && offset === undefined),
  });
  return Response.json(result);
}
