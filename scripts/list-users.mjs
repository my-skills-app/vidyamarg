import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();
const users = await p.user.findMany({
  select: { id: true, email: true, role: true, status: true, mustChange: true, passwordHash: true, data: true, createdAt: true },
  orderBy: { createdAt: 'desc' },
  take: 12,
});
for (const u of users) {
  let d = {};
  try {
    d = typeof u.data === 'string' ? JSON.parse(u.data || '{}') : u.data || {};
  } catch {}
  console.log(
    JSON.stringify({
      id: u.id,
      email: u.email,
      role: u.role,
      status: u.status,
      mustChange: u.mustChange,
      hashLen: (u.passwordHash || '').length,
      hashPrefix: (u.passwordHash || '').slice(0, 4),
      partnerId: d.partnerId,
      username: d.username,
      phone: d.phone,
      createdAt: u.createdAt,
    }),
  );
}
await p.$disconnect();
