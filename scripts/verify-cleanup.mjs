import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();
const a = await p.record.findMany({ where: { collection: 'leads', deleted: 0 } });
console.log(
  JSON.stringify(
    a.map((r) => {
      let d = {};
      try {
        d = JSON.parse(r.data);
      } catch {}
      return { id: r.id, name: d.studentName, phone: d.phone || d.whatsapp };
    }),
    null,
    2,
  ),
);
console.log({
  waMessages: await p.waMessage.count(),
  waChats: await p.waChat.count(),
  deletedStubs: await p.record.count({ where: { collection: 'leads', deleted: 1 } }),
  activeLeads: a.length,
});
await p.$disconnect();
