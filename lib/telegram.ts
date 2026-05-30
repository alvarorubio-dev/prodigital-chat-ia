export async function sendTelegramAlert(data: {
  nombre: string;
  telefono: string;
  interes: string;
}): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    console.error('Telegram: Faltan TELEGRAM_BOT_TOKEN o TELEGRAM_CHAT_ID en .env');
    return false;
  }

  const nombre = (data.nombre || 'No especificado').replace(/[<>&"]/g, (c) =>
    ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c] ?? c)
  );
  const telefono = data.telefono.replace(/[<>&"]/g, '');
  const hora = new Date().toLocaleString('es-CO', { timeZone: 'America/Bogota' });

  const message = [
    '🔥 <b>NUEVO LEAD — PRODIGITAL.LAT</b>',
    '',
    `👤 <b>Cliente:</b> ${nombre}`,
    `📱 <b>WhatsApp:</b> ${telefono}`,
    `💼 <b>Interés:</b> ${data.interes || 'Web para Contratistas'}`,
    `💰 <b>Paquete:</b> $399 USD`,
    `🕐 <b>Hora:</b> ${hora}`,
    '',
    '⚡ <b>Acción:</b> Contactar ASAP — Cupo limitado esta semana',
  ].join('\n');

  try {
    const url = `https://api.telegram.org/bot${token}/sendMessage`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'HTML',
      }),
    });

    const result = await response.json();

    if (result.ok) {
      console.log('✅ Lead enviado a Telegram correctamente');
      return true;
    }

    console.error('❌ Error Telegram API:', result.description, '| error_code:', result.error_code);
    return false;
  } catch (error) {
    console.error('❌ Error de red al enviar Telegram:', error);
    return false;
  }
}
