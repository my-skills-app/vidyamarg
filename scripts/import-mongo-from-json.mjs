/**
 * Import SQLite JSON dump into MongoDB via Prisma.
 * Usage: DATABASE_URL=mongodb+srv://... node scripts/import-mongo-from-json.mjs scripts/sqlite-export.json
 */
import { PrismaClient } from '@prisma/client';
import fs from 'fs';

const dumpPath = process.argv[2] || 'scripts/sqlite-export.json';
const prisma = new PrismaClient();

function bi(v) {
  if (v === null || v === undefined) return 0n;
  return BigInt(String(v));
}

function dt(v) {
  if (!v) return new Date();
  return new Date(v);
}

async function main() {
  const dump = JSON.parse(fs.readFileSync(dumpPath, 'utf8'));
  const t = dump.tables || {};
  console.log('Importing from', dumpPath, 'exportedAt=', dump.exportedAt);

  // Clear existing (idempotent re-run)
  await prisma.waMessage.deleteMany();
  await prisma.waChat.deleteMany();
  await prisma.waStoreMeta.deleteMany();
  await prisma.eventLog.deleteMany();
  await prisma.file.deleteMany();
  await prisma.record.deleteMany();
  await prisma.user.deleteMany();
  await prisma.meta.deleteMany();

  if (t.Meta?.length) {
    for (const row of t.Meta) {
      await prisma.meta.create({ data: { k: row.k, v: bi(row.v) } });
    }
  }
  console.log('Meta:', t.Meta?.length || 0);

  if (t.User?.length) {
    for (const row of t.User) {
      await prisma.user.create({
        data: {
          id: row.id,
          email: row.email,
          role: row.role,
          status: row.status || 'Active',
          passwordHash: row.passwordHash,
          mustChange: Number(row.mustChange || 0),
          data: row.data || '{}',
          seq: bi(row.seq),
          createdAt: dt(row.createdAt),
        },
      });
    }
  }
  console.log('User:', t.User?.length || 0);

  if (t.Record?.length) {
    for (const row of t.Record) {
      await prisma.record.create({
        data: {
          pk: `${row.collection}::${row.id}`,
          collection: row.collection,
          id: row.id,
          data: row.data || '{}',
          seq: bi(row.seq),
          deleted: Number(row.deleted || 0),
          assignedId: row.assignedId || null,
          partnerId: row.partnerId || null,
          phone10: row.phone10 || null,
          wa10: row.wa10 || null,
          updatedAt: dt(row.updatedAt),
        },
      });
    }
  }
  console.log('Record:', t.Record?.length || 0);

  if (t.File?.length) {
    for (const row of t.File) {
      await prisma.file.create({
        data: {
          id: row.id,
          leadId: row.leadId,
          docType: row.docType || null,
          originalName: row.originalName,
          mime: row.mime,
          size: Number(row.size || 0),
          path: row.path,
          uploadedBy: row.uploadedBy || null,
          createdAt: dt(row.createdAt),
        },
      });
    }
  }
  console.log('File:', t.File?.length || 0);

  if (t.EventLog?.length) {
    for (const row of t.EventLog) {
      // Mongo EventLog uses ObjectId _id — omit old numeric id
      await prisma.eventLog.create({
        data: {
          provider: row.provider,
          externalId: row.externalId || null,
          status: row.status,
          summary: row.summary || null,
          payload: row.payload || null,
          createdAt: dt(row.createdAt),
        },
      });
    }
  }
  console.log('EventLog:', t.EventLog?.length || 0);

  if (t.WaStoreMeta?.length) {
    for (const row of t.WaStoreMeta) {
      await prisma.waStoreMeta.create({
        data: { k: row.k, vv: Number(row.vv || 0) },
      });
    }
  }
  console.log('WaStoreMeta:', t.WaStoreMeta?.length || 0);

  if (t.WaChat?.length) {
    for (const row of t.WaChat) {
      await prisma.waChat.create({
        data: {
          chatKey: row.chatKey,
          phone: row.phone || '',
          name: row.name || '',
          lastTs: bi(row.lastTs),
          lastText: row.lastText || '',
        },
      });
    }
  }
  console.log('WaChat:', t.WaChat?.length || 0);

  if (t.WaMessage?.length) {
    let i = 0;
    for (const row of t.WaMessage) {
      await prisma.waMessage.create({
        data: {
          id: row.id,
          phone: row.phone || '',
          chatKey: row.chatKey,
          fromMe: Number(row.fromMe || 0),
          text: row.text || '',
          kind: row.kind || 'text',
          fileName: row.fileName || null,
          ts: bi(row.ts),
          status: row.status || 'pending',
          pushName: row.pushName || null,
          by: row.by || null,
          crm: Number(row.crm || 0),
          edited: Number(row.edited || 0),
          deleted: Number(row.deleted || 0),
          seq: bi(row.seq),
          createdAt: dt(row.createdAt),
        },
      });
      i += 1;
      if (i % 50 === 0) console.log('  WaMessage progress', i);
    }
  }
  console.log('WaMessage:', t.WaMessage?.length || 0);

  const verify = {
    Meta: await prisma.meta.count(),
    User: await prisma.user.count(),
    Record: await prisma.record.count(),
    File: await prisma.file.count(),
    EventLog: await prisma.eventLog.count(),
    WaMessage: await prisma.waMessage.count(),
    WaChat: await prisma.waChat.count(),
    WaStoreMeta: await prisma.waStoreMeta.count(),
  };
  console.log('Mongo verify counts:', verify);
  console.log('IMPORT_OK');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
