import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { startSession } from '../../../../lib/auth';
import { verifyLogin } from '../../../../lib/passkeys';

const fail = (error: string, status: number) => Response.json({ error }, { status });

export const POST: APIRoute = async ({ request, cookies }) => {
  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  if (!(await env.LOGIN_LIMITER.limit({ key: `passkey:${ip}` })).success) {
    return fail('Troppi tentativi, aspetta un minuto', 429);
  }
  const response = await request.json().catch(() => null) as any;
  if (!response || !(await verifyLogin(env.DB, request, cookies, response))) {
    return fail('Passkey non riconosciuta', 401);
  }
  await startSession(env.DB, cookies, 'full');
  return Response.json({ success: true });
};
