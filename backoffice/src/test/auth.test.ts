import { beforeEach, describe, expect, test, vi } from 'vitest';

const env = vi.hoisted(() => ({}) as any);
vi.mock('cloudflare:workers', () => ({ env }));

import { POST } from '../pages/api/auth/login';
import { hashToken } from '../lib/auth';

const stored: string[] = [];
const statement = { bind: (...args: unknown[]) => (typeof args[0] === 'string' && stored.push(args[0]), statement) };

beforeEach(() => {
  stored.length = 0;
  Object.assign(env, {
    ADMIN_USERNAME: 'admin',
    ADMIN_PASSWORD: 'segreta',
    TURNSTILE_SECRET_KEY: 'k',
    LOGIN_LIMITER: { limit: async () => ({ success: true }) },
    DB: { prepare: () => statement, batch: async () => [] },
  });
  vi.stubGlobal('fetch', async () => Response.json({ success: true }));
});

function login(password: string) {
  const form = new FormData();
  form.set('username', 'admin');
  form.set('password', password);
  form.set('cf-turnstile-response', 'tok');
  const cookies = { set: vi.fn() };
  const request = new Request('https://x.test/api/auth/login', { method: 'POST', body: form });
  return { res: POST({ request, cookies } as any) as Promise<Response>, cookies };
}

describe('login', () => {
  test('sets a session and stores only its hash', async () => {
    const { res, cookies } = login('segreta');
    expect((await res).status).toBe(200);
    const token = cookies.set.mock.calls[0][1] as string;
    expect(stored).toContain(await hashToken(token));
    expect(stored).not.toContain(token);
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
