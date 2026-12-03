import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();
const rows = await p.record.findMany({ where: { collection: 'leads', deleted: 0 } });
for (const r of rows) {
  const d = JSON.parse(r.data || '{}');
  if (String(d.source || '').includes('Meta') || d.customVariables?.externalLeadId) {
    console.log(
      JSON.stringify(
        {
          id: r.id,
          studentName: d.studentName,
          phone: d.phone,
          whatsapp: d.whatsapp,
          phone10: r.phone10,
          wa10: r.wa10,
        },
        null,
        2,
      ),
    );
  }
}
await p.$disconnect();
