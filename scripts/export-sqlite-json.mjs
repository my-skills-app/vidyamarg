/**
 * Export all Prisma SQLite tables to a JSON dump for Mongo migration.
 */
import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const dbPath = process.env.SQLITE_URL || process.env.DATABASE_URL || 'file:./prisma/db/custom.db';
const outPath = process.argv[2] || path.join(process.cwd(), 'scripts', 'sqlite-export.json');

const prisma = new PrismaClient({
  datasources: { db: { url: dbPath.startsWith('file:') ? dbPath : `file:${dbPath}` } },
});

function serialize(value) {
  if (typeof value === 'bigint') return value.toString();
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map(serialize);
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = serialize(v);
    return out;
  }
  return value;
}

async function main() {
  const dump = {
    exportedAt: new Date().toISOString(),
    source: dbPath,
    tables: {},
  };

  dump.tables.Meta = serialize(await prisma.meta.findMany());
  dump.tables.User = serialize(await prisma.user.findMany());
  dump.tables.Record = serialize(await prisma.record.findMany());
  dump.tables.File = serialize(await prisma.file.findMany());
  dump.tables.EventLog = serialize(await prisma.eventLog.findMany());
  dump.tables.WaMessage = serialize(await prisma.waMessage.findMany());
  dump.tables.WaChat = serialize(await prisma.waChat.findMany());
  dump.tables.WaStoreMeta = serialize(await prisma.waStoreMeta.findMany());

  const counts = Object.fromEntries(
    Object.entries(dump.tables).map(([k, v]) => [k, Array.isArray(v) ? v.length : 0]),
  );
  console.log('Export counts:', counts);

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(dump, null, 2));
  console.log('Wrote', outPath);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
