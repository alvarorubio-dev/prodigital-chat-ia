import { generateText } from 'ai';
import { createOpenAI } from '@ai-sdk/openai';

const MODELS_TO_TEST = [
  'deepseek/deepseek-chat:free',
  'meta-llama/llama-3.2-3b-instruct:free',
  'google/gemma-3-4b-it:free',
];

export async function GET() {
  const apiKey = process.env.OPENROUTER_API_KEY;
  const results: Record<string, unknown> = {
    timestamp: new Date().toISOString(),
    env: {
      OPENROUTER_API_KEY: apiKey ? `configurada (${apiKey.slice(0, 12)}...)` : 'NO CONFIGURADA',
      TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN ? 'configurado' : 'NO CONFIGURADO',
      TELEGRAM_CHAT_ID: process.env.TELEGRAM_CHAT_ID ? 'configurado' : 'NO CONFIGURADO',
    },
    models: {} as Record<string, unknown>,
  };

  if (!apiKey) {
    return Response.json({ ...results, error: 'OPENROUTER_API_KEY no está configurada' }, { status: 500 });
  }

  const openrouter = createOpenAI({
    apiKey,
    baseURL: 'https://openrouter.ai/api/v1',
  });

  // Verificar cuenta OpenRouter
  try {
    const authRes = await fetch('https://openrouter.ai/api/v1/auth/key', {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    const authData = await authRes.json();
    results.account = authRes.ok
      ? { status: 'válida', data: authData?.data ?? authData }
      : { status: 'error', detail: authData };
  } catch (e) {
    results.account = { status: 'error al verificar', detail: String(e) };
  }

  // Probar cada modelo
  for (const modelId of MODELS_TO_TEST) {
    try {
      const start = Date.now();
      const { text } = await generateText({
        model: openrouter(modelId),
        messages: [{ role: 'user', content: 'Di solo: OK' }],
        maxOutputTokens: 10,
      });
      (results.models as Record<string, unknown>)[modelId] = {
        status: 'OK',
        respuesta: text,
        ms: Date.now() - start,
      };
    } catch (e) {
      const errMsg = e instanceof Error ? e.message : String(e);
      (results.models as Record<string, unknown>)[modelId] = {
        status: 'ERROR',
        error: errMsg,
      };
    }
  }

  const anyWorking = Object.values(results.models as Record<string, { status: string }>).some(
    (m) => m.status === 'OK'
  );

  return Response.json({ ...results, diagnostico: anyWorking ? 'Al menos un modelo funciona' : 'Todos los modelos fallaron' });
}
