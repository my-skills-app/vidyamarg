import { db } from '@/lib/db';
import { ensureSeeded } from '@/lib/seed';

export async function GET() {
  let dbOk = false;
  try {
    await db.user.count();
    dbOk = true;
  } catch {
    dbOk = false;
  }
  void ensureSeeded();
  return Response.json({ ok: true, db: dbOk });
}

export async function POST() {
  return GET();
}
