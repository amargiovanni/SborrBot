import { describe, expect, test, vi } from 'vitest';

const getSession = vi.fn();
const full = { scope: 'full', fresh: true };
// The DB binding now comes from `cloudflare:workers`, stubbed per test.
const env = vi.hoisted(() => ({ DB: {} as unknown }));
vi.mock('cloudflare:workers', () => ({ env }));
vi.mock('../lib/auth', () => ({
  getSession: (...args: unknown[]) => getSession(...args),
}));

import { onRequest } from '../middleware';

// Headers every response must carry; a subset is enough to prove application.
const REQUIRED_HEADERS = ['X-Frame-Options', 'Content-Security-Policy', 'Strict-Transport-Security'];

interface ContextOptions {
  path: string;
  sessionToken?: string;
}

function makeContext({ path, sessionToken }: ContextOptions) {
  return {
    request: new Request(`https://backoffice.example${path}`),
    locals: {},
    cookies: {
      get: (name: string) => (name === 'session' && sessionToken ? { value: sessionToken } : undefined),
      delete: vi.fn(),
    },
    redirect: (location: string) => new Response(null, { status: 302, headers: { Location: location } }),
  } as any;
}

const next = () => Promise.resolve(new Response('page'));

function expectSecurityHeaders(res: Response) {
  for (const name of REQUIRED_HEADERS) {
    expect(res.headers.get(name), `missing ${name}`).toBeTruthy();
  }
}

describe('middleware security headers', () => {
  test('adds headers to a rendered protected page', async () => {
    getSession.mockResolvedValue(full);
    const res = await onRequest(makeContext({ path: '/dashboard', sessionToken: 'tok' }), next);
    expect(res.status).toBe(200);
    expectSecurityHeaders(res);
  });

  test('adds headers to the unauthenticated redirect to /login', async () => {
    const res = await onRequest(makeContext({ path: '/dashboard' }), next);
    expect(res.status).toBe(302);
    expect(res.headers.get('Location')).toBe('/login');
    expectSecurityHeaders(res);
  });

  test('adds headers to the invalid-session redirect to /login', async () => {
    getSession.mockResolvedValue(null);
    const ctx = makeContext({ path: '/dashboard', sessionToken: 'stale' });
    const res = await onRequest(ctx, next);
    expect(res.status).toBe(302);
    expect(res.headers.get('Location')).toBe('/login');
    expect(ctx.cookies.delete).toHaveBeenCalledWith('session', { path: '/' });
    expectSecurityHeaders(res);
  });

  test('adds headers to the already-logged-in redirect from /login to /dashboard', async () => {
    getSession.mockResolvedValue(full);
    const res = await onRequest(makeContext({ path: '/login', sessionToken: 'tok' }), next);
    expect(res.status).toBe(302);
    expect(res.headers.get('Location')).toBe('/dashboard');
    expectSecurityHeaders(res);
  });
});

describe('sessions that still have to register a passkey', () => {
  test.each(['enroll', 'recovery'])('%s: every panel page goes to /passkey', async (scope) => {
    getSession.mockResolvedValue({ scope, fresh: true });
    for (const path of ['/dashboard', '/login', '/settings']) {
      const res = await onRequest(makeContext({ path, sessionToken: 'tok' }), next);
      expect(res.headers.get('Location'), path).toBe('/passkey');
    }
  });
  test('the panel APIs answer 403', async () => {
    getSession.mockResolvedValue({ scope: 'enroll', fresh: true });
    for (const path of ['/api/config', '/api/passkeys/recovery-codes', '/api/content/texts']) {
      const res = await onRequest(makeContext({ path, sessionToken: 'tok' }), next);
      expect(res.status, path).toBe(403);
    }
  });
  test('the registration page and its two endpoints are open', async () => {
    getSession.mockResolvedValue({ scope: 'enroll', fresh: true });
    for (const path of ['/passkey', '/api/passkeys', '/api/passkeys/options']) {
      const res = await onRequest(makeContext({ path, sessionToken: 'tok' }), next);
      expect(res.status, path).toBe(200);
    }
  });
});
