import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { loginOptions } from '../../../../lib/passkeys';

export const POST: APIRoute = async ({ request, cookies }) => {
  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  if (!(await env.LOGIN_LIMITER.limit({ key: `options:${ip}` })).success) {
    return Response.json({ error: 'Troppi tentativi, aspetta un minuto' }, { status: 429 });
  }
  return Response.json(await loginOptions(env.DB, request, cookies));
};
