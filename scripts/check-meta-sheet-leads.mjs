import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();

const leads = await p.record.findMany({
  where: { collection: 'leads', deleted: 0 },
  orderBy: { seq: 'desc' },
});

const rows = leads.map((r) => {
  let d = {};
  try {
    d = JSON.parse(r.data || '{}');
  } catch {}
  return {
    id: r.id,
    name: d.studentName,
    phone: d.phone,
    whatsapp: d.whatsapp,
    source: d.source,
    provider: d.provider || d.notes?.[0],
    course: d.interestedCourse,
    state: d.state,
    email: d.email,
    externalId: d.customVariables?.externalLeadId,
    createdAt: d.createdAt,
    notes0: Array.isArray(d.notes) ? d.notes[0] : '',
  };
});

const metaish = rows.filter(
  (x) =>
    /meta|google sheets/i.test(String(x.source || '')) ||
    /meta|google sheets/i.test(String(x.provider || '')) ||
    /Meta ID:/i.test(String(x.notes0 || '')) ||
    x.externalId,
);

console.log(
  JSON.stringify(
    {
      totalActiveLeads: rows.length,
      metaOrSheetLeads: metaish.length,
      all: rows,
      metaOrSheet: metaish,
    },
    null,
    2,
  ),
);

await p.$disconnect();
