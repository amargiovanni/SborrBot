import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { generateSessionToken, createSession, constantTimeEqual } from '../../../lib/auth';

const fail = (error: string, status: number) => Response.json({ error }, { status });

export const POST: APIRoute = async ({ request, cookies }) => {
  // Fail closed: a missing secret must never mean "no check".
  if (!env.ADMIN_USERNAME || !env.ADMIN_PASSWORD || !env.TURNSTILE_SECRET_KEY) {
    return fail('Accesso non configurato', 503);
  }

  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  if (!(await env.LOGIN_LIMITER.limit({ key: ip })).success) {
    return fail('Troppi tentativi, aspetta un minuto', 429);
  }

  const formData = await request.formData();
  const username = formData.get('username')?.toString() ?? '';
  const password = formData.get('password')?.toString() ?? '';
  const turnstileToken = formData.get('cf-turnstile-response')?.toString();
  if (!turnstileToken) return fail('Verifica CAPTCHA richiesta', 400);

  const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: turnstileToken, remoteip: ip }),
  });
  const verifyData = (await verifyRes.json()) as { success: boolean };
  if (!verifyData.success) return fail('Verifica CAPTCHA fallita', 403);

  const usernameMatch = await constantTimeEqual(username, env.ADMIN_USERNAME);
  const passwordMatch = await constantTimeEqual(password, env.ADMIN_PASSWORD);
  if (!usernameMatch || !passwordMatch) return fail('Credenziali non valide', 401);

  const token = generateSessionToken();
  await createSession(env.DB, token);

  cookies.set('session', token, {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    path: '/',
    maxAge: 60 * 60 * 24, // 24h
  });

  return Response.json({ success: true });
};
