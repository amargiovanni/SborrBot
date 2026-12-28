import { env } from 'cloudflare:workers';
import type { APIRoute } from 'astro';
import { createRecoveryCodes } from '../../../lib/passkeys';
import { canChangePasskeys, tooOld } from '../../../lib/passkey-guard';

export const POST: APIRoute = async ({ locals }) => {
  if (!canChangePasskeys(locals.session)) return tooOld();
  return Response.json({ codes: await createRecoveryCodes(env.DB) });
};
