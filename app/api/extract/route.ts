// Permite que la función corra en la red Edge (más rápido para streams y sin límite de tiempo estricto)
export const runtime = 'edge';

import { createOpenAI } from '@ai-sdk/openai';
import { generateObject } from 'ai';
import { z } from 'zod';

const openrouter = createOpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY,
  headers: {
    'HTTP-Referer': 'https://prodigital.lat',
    'X-Title': 'ProDigital Extractor',
  },
});

const extractionSchema = z.object({
  nombre: z.string().nullable().describe('El nombre propio del usuario limpio de muletillas.'),
  especialidad: z.string().nullable().describe('La categoría de su servicio (ej. Landscaping).'),
});

export async function POST(req: Request) {
  try {
    const { message } = await req.json();

    const result = await generateObject({
      model: openrouter('openai/gpt-4o-mini'),
      system: `Eres un extractor de entidades para ProDigital.lat.
Tu única tarea es analizar el mensaje del usuario y extraer su nombre y/o su especialidad de negocio.

Reglas estrictas:
1. Ignora saludos ("hola", "buenas tardes") y apelativos ("hermano", "amigo", "jefe").
2. Clasifica la especialidad en estas categorías principales si es posible: Roofing, Plomería, Landscaping, HVAC, Electricidad, Remodelación.
3. Si no menciona alguno de los datos, devuélvelo como null.`,
      prompt: message,
      schema: extractionSchema,
    });

    return Response.json(result.object);
  } catch (error) {
    console.error('Error extrayendo entidades:', error);
    return Response.json({ error: 'Error al procesar el mensaje' }, { status: 500 });
  }
}
