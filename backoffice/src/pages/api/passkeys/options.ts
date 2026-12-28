import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { registrationOptions } from '../../../lib/passkeys';
import { canChangePasskeys, tooOld } from '../../../lib/passkey-guard';

export const POST: APIRoute = async ({ request, cookies, locals }) => {
  if (!canChangePasskeys(locals.session)) return tooOld();
  return Response.json(await registrationOptions(env.DB, request, cookies, env.ADMIN_USERNAME ?? 'admin'));
};
