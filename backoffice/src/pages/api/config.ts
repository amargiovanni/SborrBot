import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { updateBotConfig } from '../../lib/db';

const ALLOWED_CONFIG_KEYS = new Set(['bot_name', 'rate_limit_per_minute', 'nsfw_default', 'audio_default', 'ai_replies', 'tg_time', 'chime_pause_hours', 'images_per_day', 'tg_min_messages']);

const FORMATS: Record<string, RegExp> = {
  tg_min_messages: /^([3-9]|[1-7]\d|80)$/,
  images_per_day: /^([0-9]|[1-7]\d|80)$/,
  tg_time: /^([01]\d|2[0-3]):[0-5]\d$/,
  chime_pause_hours: /^(\d|[1-9]\d|1[0-5]\d|16[0-8])(\.5)?$/,
};

export const PUT: APIRoute = async ({ request }) => {
  if (!env?.DB) return new Response('Server error', { status: 500 });

  let body: any;
  try {
    body = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }
  const { key, value } = body;
  if (!key || value === undefined) {
    return new Response(JSON.stringify({ error: 'key e value sono obbligatori' }), { status: 400 });
  }
  if (typeof key !== 'string' || !ALLOWED_CONFIG_KEYS.has(key)) {
    return new Response(JSON.stringify({ error: 'Chiave di configurazione non valida' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  if (typeof value !== 'string' || value.length > 500 || (FORMATS[key] && !FORMATS[key].test(value))) {
    return new Response(JSON.stringify({ error: 'Valore non valido' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  await updateBotConfig(env.DB, key, value);
  return Response.json({ success: true });
};
