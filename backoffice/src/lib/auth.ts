import type { AstroCookies } from 'astro';

export async function constantTimeEqual(a: string, b: string): Promise<boolean> {
  const encoder = new TextEncoder();
  const keyData = encoder.encode('constant-time-comparison-key');
  const key = await crypto.subtle.importKey('raw', keyData, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const hmacA = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(a)));
  const hmacB = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(b)));
  if (hmacA.byteLength !== hmacB.byteLength) return false;
  let result = 0;
  for (let i = 0; i < hmacA.byteLength; i++) {
    result |= hmacA[i] ^ hmacB[i];
  }
  return result === 0;
}

export function generateSessionToken(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, b => b.toString(16).padStart(2, '0')).join('');
}

// Only the hash is stored: a leaked database holds no usable session.
export async function hashToken(token: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

// 'enroll' (password, before the first passkey) and 'recovery' (password plus a
// recovery code) can only register a passkey; 'full' can use the panel.
export type Scope = 'enroll' | 'recovery' | 'full';
export interface Session { scope: Scope; fresh: boolean }

export async function createSession(db: D1Database, token: string, scope: Scope): Promise<void> {
  await db.batch([
    db.prepare("DELETE FROM sessions WHERE expires_at <= datetime('now')"),
    db.prepare("INSERT INTO sessions (token, expires_at, scope) VALUES (?, datetime('now', '+24 hours'), ?)")
      .bind(await hashToken(token), scope),
  ]);
}

/** `fresh`: signed in less than ten minutes ago, required to change the passkeys. */
export async function getSession(db: D1Database, token: string): Promise<Session | null> {
  const row = await db.prepare(
    `SELECT scope, created_at > datetime('now', '-10 minutes') AS fresh FROM sessions
     WHERE token = ? AND expires_at > datetime('now')
       AND (scope != 'enroll' OR NOT EXISTS (SELECT 1 FROM passkeys))`
  ).bind(await hashToken(token)).first<{ scope: Scope; fresh: number }>();
  return row ? { scope: row.scope, fresh: !!row.fresh } : null;
}

export async function startSession(db: D1Database, cookies: AstroCookies, scope: Scope): Promise<void> {
  const token = generateSessionToken();
  await createSession(db, token, scope);
  cookies.set('session', token, {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    path: '/',
    maxAge: 60 * 60 * 24, // 24h
  });
}

export async function deleteSession(db: D1Database, token: string): Promise<void> {
  await db.prepare('DELETE FROM sessions WHERE token = ?').bind(await hashToken(token)).run();
}
