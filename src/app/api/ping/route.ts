import { ensureSeeded } from '@/lib/seed';
import { waStatus } from '@/lib/whatsapp-gateway';

export async function GET() {
  void ensureSeeded();
  const status = await waStatus();
  return Response.json({ ok: true, wa: status.state });
}

export async function POST() {
  return GET();
}
