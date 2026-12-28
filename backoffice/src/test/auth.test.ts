import { beforeEach, describe, expect, test, vi } from 'vitest';
import { testDb } from './d1';

const env = vi.hoisted(() => ({}) as any);
vi.mock('cloudflare:workers', () => ({ env }));

import { POST } from '../pages/api/auth/login';
import { createSession, getSession, hashToken } from '../lib/auth';
import { addPasskey, createRecoveryCodes, removePasskey } from '../lib/passkeys';

const addKey = (id: string) => addPasskey(env.DB, { id, publicKey: new Uint8Array([1, 2]), counter: 0, transports: [] }, id);

beforeEach(() => {
  Object.assign(env, {
    ADMIN_USERNAME: 'admin',
    ADMIN_PASSWORD: 'segreta',
    TURNSTILE_SECRET_KEY: 'k',
    LOGIN_LIMITER: { limit: async () => ({ success: true }) },
    DB: testDb(),
  });
  vi.stubGlobal('fetch', async () => Response.json({ success: true }));
});

function login(password: string, recoveryCode?: string) {
  const form = new FormData();
  form.set('username', 'admin');
  form.set('password', password);
  form.set('cf-turnstile-response', 'tok');
  if (recoveryCode !== undefined) form.set('recovery_code', recoveryCode);
  const cookies = { set: vi.fn() };
  const request = new Request('https://x.test/api/auth/login', { method: 'POST', body: form });
  return { res: POST({ request, cookies } as any) as Promise<Response>, cookies };
}

const tokenOf = (cookies: { set: ReturnType<typeof vi.fn> }) => cookies.set.mock.calls[0][1] as string;

describe('login', () => {
  test('with no passkey yet, the password only opens the enrolment', async () => {
    const { res, cookies } = login('segreta');
    expect((await res).status).toBe(200);
    expect((await getSession(env.DB, tokenOf(cookies)))?.scope).toBe('enroll');
  });
  test('stores only the hash of the session token', async () => {
    const { res, cookies } = login('segreta');
    await res;
    const rows = (await env.DB.prepare('SELECT token FROM sessions').all()).results;
    expect(rows).toEqual([{ token: await hashToken(tokenOf(cookies)) }]);
  });
  test('rejects a wrong password', async () => {
    expect((await login('no').res).status).toBe(401);
  });
  test('refuses to work without Turnstile configured', async () => {
    delete env.TURNSTILE_SECRET_KEY;
    expect((await login('segreta').res).status).toBe(503);
  });
  test('refuses to work without admin credentials', async () => {
    delete env.ADMIN_PASSWORD;
    expect((await login('').res).status).toBe(503);
  });
  test('throttles repeated attempts', async () => {
    env.LOGIN_LIMITER = { limit: async () => ({ success: false }) };
    expect((await login('segreta').res).status).toBe(429);
  });
});

describe('login once a passkey exists', () => {
  beforeEach(() => addKey('phone'));

  test('the password alone no longer gets in', async () => {
    const { res, cookies } = login('segreta');
    expect((await res).status).toBe(403);
    expect(cookies.set).not.toHaveBeenCalled();
  });
  test('password plus a recovery code opens a recovery session, once', async () => {
    const [code] = await createRecoveryCodes(env.DB);
    const first = login('segreta', ` ${code.toLowerCase()} `);
    expect((await first.res).status).toBe(200);
    expect((await getSession(env.DB, tokenOf(first.cookies)))?.scope).toBe('recovery');
    expect((await login('segreta', code).res).status).toBe(401);
  });
  test('a recovery code is useless with a wrong password, and is not burnt', async () => {
    const [code] = await createRecoveryCodes(env.DB);
    expect((await login('no', code).res).status).toBe(401);
    expect((await login('segreta', code).res).status).toBe(200);
  });
});

describe('sessions and passkeys', () => {
  test('an enrolment session dies as soon as a passkey exists', async () => {
    await createSession(env.DB, 't', 'enroll');
    await addKey('phone');
    expect(await getSession(env.DB, 't')).toBeNull();
  });
  test('a full session is fresh only for ten minutes', async () => {
    await createSession(env.DB, 't', 'full');
    expect(await getSession(env.DB, 't')).toEqual({ scope: 'full', fresh: true });
    await env.DB.prepare("UPDATE sessions SET created_at = datetime('now', '-11 minutes')").run();
    expect(await getSession(env.DB, 't')).toEqual({ scope: 'full', fresh: false });
  });
  test('an expired session is gone the same day it expires', async () => {
    await createSession(env.DB, 't', 'full');
    await env.DB.prepare("UPDATE sessions SET expires_at = datetime('now', '-1 minute')").run();
    expect(await getSession(env.DB, 't')).toBeNull();
  });
  test('the last passkey cannot be removed', async () => {
    await addKey('phone');
    expect(await removePasskey(env.DB, 'phone')).toBe(false);
    await addKey('mac');
    expect(await removePasskey(env.DB, 'phone')).toBe(true);
    expect(await removePasskey(env.DB, 'mac')).toBe(false);
  });
});
