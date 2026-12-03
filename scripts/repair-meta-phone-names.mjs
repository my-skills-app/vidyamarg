import { PrismaClient } from '@prisma/client';

const p = new PrismaClient();

function phone10(raw) {
  const d = String(raw || '').replace(/\D/g, '');
  return d.length >= 10 ? d.slice(-10) : d;
}

function cleanName(raw) {
  let name = String(raw || '')
    .replace(/[\u0000-\u001f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const parts = name.split(' ');
  if (parts.length >= 4 && parts.length % 2 === 0) {
    const mid = parts.length / 2;
    const a = parts.slice(0, mid).join(' ');
    const b = parts.slice(mid).join(' ');
    if (a.toLowerCase() === b.toLowerCase()) name = a;
  }
  return name;
}

const rows = await p.record.findMany({ where: { collection: 'leads', deleted: 0 } });
let fixed = 0;
for (const r of rows) {
  let d;
  try {
    d = JSON.parse(r.data || '{}');
  } catch {
    continue;
  }
  const nextName = cleanName(d.studentName);
  const nextPhone = phone10(d.phone) || String(d.phone || '');
  const nextWa = phone10(d.whatsapp) || nextPhone;
  if (nextName === d.studentName && nextPhone === d.phone && nextWa === d.whatsapp) continue;

  d.studentName = nextName || d.studentName;
  d.phone = nextPhone;
  d.whatsapp = nextWa;
  await p.record.update({
    where: { collection_id: { collection: 'leads', id: r.id } },
    data: {
      data: JSON.stringify(d),
      phone10: phone10(nextPhone) || null,
      wa10: phone10(nextWa) || null,
    },
  });
  fixed++;
  console.log('FIXED', r.id, { name: d.studentName, phone: d.phone, whatsapp: d.whatsapp });
}
console.log(JSON.stringify({ fixed, total: rows.length }));
await p.$disconnect();
