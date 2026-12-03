/**
 * Remove CRM WhatsApp history for soft-deleted leads.
 * Does NOT touch WhatsApp itself — only MongoDB WaMessage / WaChat / lead JSON.
 */
import { PrismaClient } from '@prisma/client';

const p = new PrismaClient();

function digits10(raw) {
  const d = String(raw || '').replace(/\D/g, '');
  if (d.length >= 10) return d.slice(-10);
  return d;
}

function chatKeysForPhone(raw) {
  const d = String(raw || '').replace(/\D/g, '');
  if (!d) return [];
  const keys = new Set();
  keys.add(d);
  if (d.length === 10) {
    keys.add('91' + d);
    keys.add('+91' + d);
  }
  if (d.length > 10 && d.startsWith('91')) {
    keys.add(d.slice(-10));
    keys.add(d);
  }
  return [...keys];
}

async function main() {
  const deletedLeads = await p.record.findMany({
    where: { collection: 'leads', deleted: 1 },
  });
  const activeLeads = await p.record.findMany({
    where: { collection: 'leads', deleted: 0 },
  });

  const activePhones = new Set();
  for (const r of activeLeads) {
    try {
      const d = JSON.parse(r.data || '{}');
      const p10 = digits10(d.whatsapp || d.phone);
      if (p10.length === 10) activePhones.add(p10);
    } catch {
      /* ignore */
    }
  }

  const targetKeys = new Set();
  const targetLeadIds = [];
  for (const r of deletedLeads) {
    targetLeadIds.push(r.id);
    // Prefer phone columns if present
    for (const key of chatKeysForPhone(r.phone10 || r.wa10 || '')) {
      const p10 = digits10(key);
      if (p10.length === 10 && activePhones.has(p10)) continue; // keep if still used by active lead
      targetKeys.add(key);
    }
    try {
      const d = JSON.parse(r.data || '{}');
      for (const key of chatKeysForPhone(d.whatsapp || d.phone || '')) {
        const p10 = digits10(key);
        if (p10.length === 10 && activePhones.has(p10)) continue;
        targetKeys.add(key);
      }
    } catch {
      /* empty {} data on soft-delete */
    }
  }

  // Also find WaChats whose phone matches deleted-only numbers
  const allChats = await p.waChat.findMany();
  for (const c of allChats) {
    const p10 = digits10(c.phone || c.chatKey);
    if (p10.length !== 10) continue;
    if (activePhones.has(p10)) continue;
    // If this chat phone isn't on any active lead, and we have deleted leads, treat as orphan cleanup
    // Only delete orphans that belong to deleted lead phones OR have no active owner
    const belongsToDeleted =
      [...targetKeys].some((k) => digits10(k) === p10) ||
      deletedLeads.some((r) => digits10(r.phone10 || r.wa10 || '') === p10);
    if (belongsToDeleted || (!activePhones.has(p10) && deletedLeads.length > 0 && belongsToDeleted)) {
      targetKeys.add(c.chatKey);
      if (c.phone) targetKeys.add(c.phone);
      targetKeys.add(p10);
      targetKeys.add('91' + p10);
    }
  }

  const keyList = [...targetKeys].filter(Boolean);
  console.log(
    JSON.stringify(
      {
        deletedLeads: deletedLeads.length,
        activeLeads: activeLeads.length,
        targetKeys: keyList.length,
        sampleKeys: keyList.slice(0, 10),
      },
      null,
      2,
    ),
  );

  let deletedMessages = 0;
  let deletedChats = 0;

  if (keyList.length) {
    const msgRes = await p.waMessage.deleteMany({
      where: {
        OR: [{ chatKey: { in: keyList } }, { phone: { in: keyList } }],
      },
    });
    deletedMessages = msgRes.count;

    const chatRes = await p.waChat.deleteMany({
      where: {
        OR: [{ chatKey: { in: keyList } }, { phone: { in: keyList } }],
      },
    });
    deletedChats = chatRes.count;
  }

  // Ensure deleted lead JSON has no leftover history blobs
  let clearedLeadJson = 0;
  for (const r of deletedLeads) {
    let data = {};
    try {
      data = JSON.parse(r.data || '{}');
    } catch {
      data = {};
    }
    const hasHist =
      (Array.isArray(data.whatsappHistory) && data.whatsappHistory.length > 0) ||
      (Array.isArray(data.activities) && data.activities.length > 0) ||
      (Array.isArray(data.callLogs) && data.callLogs.length > 0) ||
      (Array.isArray(data.emails) && data.emails.length > 0) ||
      (Array.isArray(data.notes) && data.notes.length > 0);
    if (!hasHist && (!r.data || r.data === '{}')) continue;
    await p.record.update({
      where: { collection_id: { collection: 'leads', id: r.id } },
      data: { data: '{}' },
    });
    clearedLeadJson += 1;
  }

  const remaining = {
    waMessages: await p.waMessage.count(),
    waChats: await p.waChat.count(),
    deletedLeads: await p.record.count({ where: { collection: 'leads', deleted: 1 } }),
    activeLeads: await p.record.count({ where: { collection: 'leads', deleted: 0 } }),
  };

  console.log(
    JSON.stringify(
      {
        deletedMessages,
        deletedChats,
        clearedLeadJson,
        remaining,
      },
      null,
      2,
    ),
  );
  console.log('CLEANUP_OK');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => p.$disconnect());
