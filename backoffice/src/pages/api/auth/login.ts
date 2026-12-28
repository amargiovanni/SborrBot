import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { startSession, constantTimeEqual } from '../../../lib/auth';
import { hasPasskeys, useRecoveryCode } from '../../../lib/passkeys';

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

  // With a passkey registered the password alone opens nothing.
  if (!(await hasPasskeys(env.DB))) {
    await startSession(env.DB, cookies, 'enroll');
  } else {
    const code = formData.get('recovery_code')?.toString() ?? '';
    if (!code) return fail('Ora si entra con la passkey', 403);
    if (!(await useRecoveryCode(env.DB, code))) return fail('Credenziali non valide', 401);
    await startSession(env.DB, cookies, 'recovery');
  }

  return Response.json({ success: true });
};
