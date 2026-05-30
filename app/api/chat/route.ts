import { sendTelegramAlert } from '@/lib/telegram';

export async function POST(req: Request) {
  try {
    const { nombre, profesion, telefono } = await req.json();

    if (!telefono) {
      return Response.json({ error: 'Falta telefono' }, { status: 400 });
    }

    const sent = await sendTelegramAlert({
      nombre: nombre || 'No especificado',
      telefono,
      interes: profesion ? `${profesion} — Web para Contratistas USA` : 'Web para Contratistas USA',
    });

    console.log(`Lead recibido — nombre: ${nombre}, profesion: ${profesion}, tel: ${telefono} | Telegram: ${sent ? '✅' : '❌'}`);

    return Response.json({ ok: true, sent });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('Error en /api/chat:', msg);
    return Response.json({ error: msg }, { status: 500 });
  }
}
