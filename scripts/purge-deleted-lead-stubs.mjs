import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();
const res = await p.record.deleteMany({ where: { collection: 'leads', deleted: 1 } });
console.log('Purged soft-deleted lead stubs:', res.count);
console.log('Active leads left:', await p.record.count({ where: { collection: 'leads', deleted: 0 } }));
await p.$disconnect();
