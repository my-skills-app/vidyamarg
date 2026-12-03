import { PrismaClient } from '@prisma/client';

const url = process.argv[2];
if (!url) {
  console.error('Usage: node scripts/inspect-sqlite-leads.mjs file:C:/path/to.db');
  process.exit(1);
}

const p = new PrismaClient({ datasources: { db: { url } } });
const rows = await p.record.findMany({ where: { collection: 'leads' } });
let active = 0;
let deletedEmpty = 0;
let deletedWithData = 0;
const names = [];
for (const r of rows) {
  const hasData = r.data && r.data !== '{}';
  if (r.deleted) {
    if (hasData) deletedWithData++;
    else deletedEmpty++;
  } else {
    active++;
    try {
      const d = JSON.parse(r.data);
      names.push(d.studentName || r.id);
    } catch {
      names.push(r.id);
    }
  }
}
console.log(JSON.stringify({ url, total: rows.length, active, deletedEmpty, deletedWithData, activeNames: names }, null, 2));
await p.$disconnect();
