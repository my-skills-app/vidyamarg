import { attachUserFromRequest, isStaff } from '@/lib/auth';

export async function POST(req: Request) {
  const me = await attachUserFromRequest(req);
  if (!me) return Response.json({ error: 'Please sign in.' }, { status: 401 });
  if (!isStaff(me)) return Response.json({ error: 'Staff only.' }, { status: 403 });
  try {
    const body = await req.json();
    const prompt = String(body?.prompt || '');
    if (!prompt) return Response.json({ error: 'Prompt is required.' }, { status: 400 });
    const { default: ZAI } = await import('z-ai-web-dev-sdk');
    const zai = await ZAI.create();
    const completion = await zai.chat.completions.create({
      messages: [
        { role: 'system', content: 'You are the Chief Admissions Intelligence & Business Analytics AI Engine for Vidya Marg CRM. Provide high-impact business analysis in clean executive Markdown with structured headers.' },
        { role: 'user', content: prompt },
      ],
    });
    const text = completion?.choices?.[0]?.message?.content || '';
    return Response.json({ text, model: 'zai' });
  } catch (e: any) {
    return Response.json({ error: e?.message || 'Generation failed' }, { status: 500 });
  }
}
