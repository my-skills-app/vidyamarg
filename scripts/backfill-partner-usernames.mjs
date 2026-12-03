/**
 * Backfill user.data.username from partners collection so Username login works
 * for existing B2B accounts.
 */
import { PrismaClient } from '@prisma/client';

const p = new PrismaClient();

function parse(raw) {
  try {
    return typeof raw === 'string' ? JSON.parse(raw || '{}') : raw || {};
  } catch {
    return {};
  }
}

const partners = await p.record.findMany({
  where: { collection: 'partners', deleted: 0 },
});
const users = await p.user.findMany({ where: { role: 'B2B_PARTNER' } });

let updated = 0;
for (const u of users) {
  const ud = parse(u.data);
  if (ud.username) continue;
  const pid = ud.partnerId;
  if (!pid) continue;
  const partner = partners.find((r) => r.id === pid || parse(r.data).id === pid);
  if (!partner) continue;
  const pd = parse(partner.data);
  const username = String(pd.username || pid).trim();
  if (!username) continue;
  ud.username = username;
  await p.user.update({
    where: { id: u.id },
    data: { data: JSON.stringify(ud) },
  });
  updated += 1;
  console.log('username set', u.email, username, pid);
}

console.log('DONE updated=', updated);
await p.$disconnect();
