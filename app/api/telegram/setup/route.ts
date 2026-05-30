import { setWebhook } from '@/lib/telegramWebhook';

export async function GET(req: Request) {
  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_URL ||
    new URL(req.url).origin;

  const webhookUrl = `${baseUrl}/api/telegram/webhook`;
  const result = await setWebhook(webhookUrl);

  return Response.json({
    success: result,
    webhook_url: webhookUrl,
    message: result
      ? '✅ Webhook configurado correctamente'
      : '❌ Error al configurar webhook. Verifica TELEGRAM_BOT_TOKEN.',
  });
}
