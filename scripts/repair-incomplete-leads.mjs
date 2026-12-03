import { PrismaClient } from '@prisma/client';

function normalizeLead(lead) {
  if (!lead || typeof lead !== 'object') return lead;
  return {
    ...lead,
    studentName: lead.studentName || '',
    phone: lead.phone || '',
    whatsapp: lead.whatsapp || lead.phone || '',
    email: lead.email || '',
    studentId: lead.studentId || lead.id || '',
    interestedCourse: lead.interestedCourse || '',
    preferredUniversity: lead.preferredUniversity || '',
    stage: lead.stage || 'NEW',
    totalFee: typeof lead.totalFee === 'number' && Number.isFinite(lead.totalFee) ? lead.totalFee : 0,
    expectedCommission:
      typeof lead.expectedCommission === 'number' && Number.isFinite(lead.expectedCommission)
        ? lead.expectedCommission
        : 0,
    documents: Array.isArray(lead.documents) ? lead.documents : [],
    whatsappHistory: Array.isArray(lead.whatsappHistory) ? lead.whatsappHistory : [],
    activities: Array.isArray(lead.activities) ? lead.activities : [],
    callLogs: Array.isArray(lead.callLogs) ? lead.callLogs : [],
    emails: Array.isArray(lead.emails) ? lead.emails : [],
    notes: Array.isArray(lead.notes) ? lead.notes : [],
    payments: Array.isArray(lead.payments) ? lead.payments : [],
  };
}

const p = new PrismaClient();
const rows = await p.record.findMany({ where: { collection: 'leads', deleted: 0 } });
let fixed = 0;
for (const r of rows) {
  const raw = JSON.parse(r.data || '{}');
  const next = normalizeLead(raw);
  if (JSON.stringify(raw) === JSON.stringify(next)) continue;
  await p.record.update({
    where: { collection_id: { collection: 'leads', id: r.id } },
    data: { data: JSON.stringify(next) },
  });
  fixed += 1;
  console.log('repaired', r.id, next.studentName);
}
console.log('REPAIR_OK', { scanned: rows.length, fixed });
await p.$disconnect();
