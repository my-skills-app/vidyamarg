import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();
const chats = await p.waChat.findMany({ take: 20, orderBy: { lastTs: 'desc' } });
console.log(
  'CHATS',
  JSON.stringify(
    chats.map((c) => ({ chatKey: c.chatKey, phone: c.phone, name: c.name })),
    null,
    2,
  ),
);
const sample = await p.waMessage.findMany({ take: 30, orderBy: { ts: 'desc' } });
const keys = [...new Set(sample.map((m) => m.chatKey))];
const phones = [...new Set(sample.map((m) => m.phone))];
console.log('MSG_CHATKEYS', keys);
console.log('MSG_PHONES', phones);
console.log(
  'SAMPLE',
  JSON.stringify(
    sample.slice(0, 8).map((m) => ({
      chatKey: m.chatKey,
      phone: m.phone,
      fromMe: m.fromMe,
      text: String(m.text || '').slice(0, 40),
    })),
    null,
    2,
  ),
);
await p.$disconnect();
