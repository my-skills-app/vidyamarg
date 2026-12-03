import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();
const users = await p.user.count();
const records = await p.record.findMany({ select: { collection: true, deleted: true, id: true } });
const by = {};
for (const r of records) {
  const k = `${r.collection}${r.deleted ? ':deleted' : ''}`;
  by[k] = (by[k] || 0) + 1;
}
const leads = records.filter((r) => r.collection === 'leads' && !r.deleted);
console.log(JSON.stringify({ authUsers: users, recordTotal: records.length, byCollection: by, activeLeads: leads.length }, null, 2));
await p.$disconnect();
