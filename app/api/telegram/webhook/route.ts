import { generateText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';
import { sendTelegramMessage } from '@/lib/telegramWebhook';

// In-memory conversation store (resets on cold start; use Supabase for persistence)
const conversations = new Map<number, { role: 'user' | 'assistant'; content: string }[]>();

const SYSTEM_PROMPT =
  'Eres un asistente de ventas de ProDigital.lat, agencia de desarrollo web e integración con IA. ' +
  'Ayuda al usuario con sus preguntas sobre automatización con IA, Next.js y soluciones digitales. ' +
  'Sé directo, profesional y conciso (máximo 2 oraciones por respuesta).';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const message = body?.message;

    if (!message || message?.from?.is_bot) {
      return Response.json({ ok: true });
    }

    const chatId: number = message.chat.id;
    const userText: string = message.text ?? '';

    if (!userText.trim()) return Response.json({ ok: true });

    if (!conversations.has(chatId)) {
      conversations.set(chatId, []);
    }
    const history = conversations.get(chatId)!;
    history.push({ role: 'user', content: userText });

    const openrouter = createOpenAI({
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey: process.env.OPENROUTER_API_KEY ?? '',
    });

    const { text } = await generateText({
      model: openrouter('google/gemini-2.0-flash-exp:free'),
      system: SYSTEM_PROMPT,
      messages: history,
    });

    history.push({ role: 'assistant', content: text });

    // Keep history bounded to last 20 messages
    if (history.length > 20) history.splice(0, history.length - 20);

    await sendTelegramMessage(chatId, text);

    return Response.json({ ok: true });
  } catch (error) {
    console.error('❌ Telegram webhook error:', error);
    return Response.json({ ok: false }, { status: 500 });
  }
}
