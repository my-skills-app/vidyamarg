import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();
const users = await p.user.count();
const records = await p.record.count();
const wa = await p.waMessage.count();
console.log({ users, records, waMessages: wa });
await p.$disconnect();
