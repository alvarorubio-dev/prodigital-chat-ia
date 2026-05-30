export async function sendTelegramMessage(chatId: number, text: string): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    console.error('❌ Telegram: Falta TELEGRAM_BOT_TOKEN');
    return false;
  }
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'Markdown' }),
    });
    const result = await res.json();
    return result.ok === true;
  } catch (error) {
    console.error('Error enviando mensaje a Telegram:', error);
    return false;
  }
}

export async function setWebhook(url: string): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    console.error('❌ Telegram: Falta TELEGRAM_BOT_TOKEN');
    return false;
  }
  try {
    const response = await fetch(
      `https://api.telegram.org/bot${token}/setWebhook?url=${encodeURIComponent(url)}`
    );
    const result = await response.json();
    return result.ok === true;
  } catch (error) {
    console.error('Error configurando webhook:', error);
    return false;
  }
}
