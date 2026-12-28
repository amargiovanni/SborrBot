import type { Session } from './auth';

// A session left open must not be enough to add or remove a passkey.
export const canChangePasskeys = (session?: Session) =>
  !!session && (session.scope !== 'full' || session.fresh);

export const tooOld = () =>
  Response.json({ error: 'Per toccare le passkey esci e rientra: vale per 10 minuti' }, { status: 403 });
