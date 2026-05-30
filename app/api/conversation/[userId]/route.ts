import { pendingMessages } from '@/lib/conversationStore';

export async function GET(
  _req: Request,
  { params }: { params: { userId: string } }
) {
  const { userId } = params;
  const messages = pendingMessages.get(userId) ?? [];
  pendingMessages.delete(userId);
  return Response.json({ messages });
}

export async function POST(
  req: Request,
  { params }: { params: { userId: string } }
) {
  const { userId } = params;
  const { role, content } = await req.json();
  if (!role || !content) {
    return Response.json({ error: 'Missing role or content' }, { status: 400 });
  }
  const queue = pendingMessages.get(userId) ?? [];
  queue.push({ role, content, ts: Date.now() });
  pendingMessages.set(userId, queue);
  return Response.json({ ok: true });
}
