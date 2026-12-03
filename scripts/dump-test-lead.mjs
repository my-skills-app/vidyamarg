import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();
const rows = await p.record.findMany({ where: { collection: 'leads', deleted: 0 } });
for (const r of rows) {
  const d = JSON.parse(r.data || '{}');
  console.log(
    JSON.stringify(
      {
        id: r.id,
        name: d.studentName,
        totalFee: d.totalFee,
        keys: Object.keys(d).sort(),
        hasDocs: Array.isArray(d.documents),
        hasWA: Array.isArray(d.whatsappHistory),
        hasActivities: Array.isArray(d.activities),
        hasPayments: Array.isArray(d.payments),
        hasNotes: Array.isArray(d.notes),
        hasCallLogs: Array.isArray(d.callLogs),
        hasEmails: Array.isArray(d.emails),
      },
      null,
      2,
    ),
  );
}
await p.$disconnect();
