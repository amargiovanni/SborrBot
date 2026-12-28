import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { startSession } from '../../../lib/auth';
import { countRecoveryCodes, createRecoveryCodes, register, removePasskey } from '../../../lib/passkeys';
import { canChangePasskeys, tooOld } from '../../../lib/passkey-guard';

const fail = (error: string, status: number) => Response.json({ error }, { status });

export const POST: APIRoute = async ({ request, cookies, locals }) => {
  if (!canChangePasskeys(locals.session)) return tooOld();
  const body = await request.json().catch(() => null) as any;
  const name = typeof body?.name === 'string' ? body.name.trim().slice(0, 40) : '';
  if (!body?.response) return fail('Richiesta non valida', 400);
  if (!(await register(env.DB, request, cookies, body.response, name || 'Passkey'))) {
    return fail('Registrazione non riuscita, riprova', 400);
  }

  // First passkey through the door: every other session goes, this one is renewed.
  if (locals.session!.scope !== 'full') {
    await env.DB.prepare('DELETE FROM sessions').run();
    await startSession(env.DB, cookies, 'full');
  }
  const codes = (await countRecoveryCodes(env.DB)) === 0 ? await createRecoveryCodes(env.DB) : undefined;
  return Response.json({ success: true, codes });
};

export const DELETE: APIRoute = async ({ request, cookies, locals }) => {
  if (!canChangePasskeys(locals.session)) return tooOld();
  const body = await request.json().catch(() => null) as any;
  if (typeof body?.id !== 'string') return fail('Richiesta non valida', 400);
  if (!(await removePasskey(env.DB, body.id))) return fail("L'ultima passkey non si può togliere", 409);
  // The removed device may be a lost one with the panel still open.
  await env.DB.prepare('DELETE FROM sessions').run();
  await startSession(env.DB, cookies, 'full');
  return Response.json({ success: true });
};
