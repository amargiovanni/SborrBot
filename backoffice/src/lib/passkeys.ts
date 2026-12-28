import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
  type AuthenticationResponseJSON,
  type RegistrationResponseJSON,
  type WebAuthnCredential,
} from '@simplewebauthn/server';
import type { AstroCookies } from 'astro';
import { generateSessionToken, hashToken } from './auth';

// The relying party is the exact host serving the panel: passkeys do not carry
// over to another domain, and no other Worker of the account can ask for them.
const relyingParty = (request: Request) => {
  const url = new URL(request.url);
  return { rpID: url.hostname, origin: url.origin };
};

export interface Passkey {
  id: string;
  public_key: string;
  counter: number;
  transports: string;
  name: string;
  created_at: string;
  last_used_at: string | null;
}

export async function listPasskeys(db: D1Database): Promise<Passkey[]> {
  return (await db.prepare('SELECT * FROM passkeys ORDER BY created_at').all<Passkey>()).results;
}

export async function hasPasskeys(db: D1Database): Promise<boolean> {
  return !!(await db.prepare('SELECT 1 FROM passkeys LIMIT 1').first());
}

export async function addPasskey(db: D1Database, credential: WebAuthnCredential, name: string): Promise<void> {
  await db.prepare('INSERT INTO passkeys (id, public_key, counter, transports, name) VALUES (?, ?, ?, ?, ?)')
    .bind(
      credential.id,
      btoa(String.fromCharCode(...credential.publicKey)),
      credential.counter,
      JSON.stringify(credential.transports ?? []),
      name,
    ).run();
}

/** Never removes the last one, or the password would silently work again. */
export async function removePasskey(db: D1Database, id: string): Promise<boolean> {
  const result = await db.prepare('DELETE FROM passkeys WHERE id = ? AND (SELECT COUNT(*) FROM passkeys) > 1')
    .bind(id).run();
  return result.meta.changes > 0;
}

// ── Challenges: single use, five minutes, tied to the browser by a cookie ──

type Kind = 'register' | 'login';

async function saveChallenge(db: D1Database, cookies: AstroCookies, kind: Kind, challenge: string): Promise<void> {
  const id = generateSessionToken();
  await db.batch([
    db.prepare("DELETE FROM auth_challenges WHERE expires_at <= datetime('now')"),
    db.prepare("INSERT INTO auth_challenges (id, kind, challenge, expires_at) VALUES (?, ?, ?, datetime('now', '+5 minutes'))")
      .bind(await hashToken(id), kind, challenge),
  ]);
  cookies.set('challenge', id, { httpOnly: true, secure: true, sameSite: 'strict', path: '/api', maxAge: 300 });
}

async function takeChallenge(db: D1Database, cookies: AstroCookies, kind: Kind): Promise<string | null> {
  const id = cookies.get('challenge')?.value;
  if (!id) return null;
  cookies.delete('challenge', { path: '/api' });
  const row = await db.prepare(
    "DELETE FROM auth_challenges WHERE id = ? AND kind = ? AND expires_at > datetime('now') RETURNING challenge"
  ).bind(await hashToken(id), kind).first<{ challenge: string }>();
  return row?.challenge ?? null;
}

// ── Ceremonies ──

export async function registrationOptions(db: D1Database, request: Request, cookies: AstroCookies, userName: string) {
  const existing = await listPasskeys(db);
  const options = await generateRegistrationOptions({
    rpName: 'SborrBot',
    rpID: relyingParty(request).rpID,
    userName,
    userID: new TextEncoder().encode('sborrbot-admin'),
    excludeCredentials: existing.map((p) => ({ id: p.id, transports: JSON.parse(p.transports) })),
    authenticatorSelection: { residentKey: 'required', userVerification: 'required' },
  });
  await saveChallenge(db, cookies, 'register', options.challenge);
  return options;
}

export async function register(
  db: D1Database, request: Request, cookies: AstroCookies, response: RegistrationResponseJSON, name: string,
): Promise<boolean> {
  const challenge = await takeChallenge(db, cookies, 'register');
  if (!challenge) return false;
  const { rpID, origin } = relyingParty(request);
  try {
    const result = await verifyRegistrationResponse({
      response, expectedChallenge: challenge, expectedOrigin: origin, expectedRPID: rpID,
    });
    if (!result.verified) return false;
    await addPasskey(db, result.registrationInfo.credential, name);
    return true;
  } catch (error) {
    console.warn('passkey registration refused', error);
    return false;
  }
}

export async function loginOptions(db: D1Database, request: Request, cookies: AstroCookies) {
  const options = await generateAuthenticationOptions({
    rpID: relyingParty(request).rpID,
    userVerification: 'required',
  });
  await saveChallenge(db, cookies, 'login', options.challenge);
  return options;
}

export async function verifyLogin(
  db: D1Database, request: Request, cookies: AstroCookies, response: AuthenticationResponseJSON,
): Promise<boolean> {
  const challenge = await takeChallenge(db, cookies, 'login');
  if (!challenge || typeof response?.id !== 'string') return false;
  const passkey = await db.prepare('SELECT * FROM passkeys WHERE id = ?').bind(response.id).first<Passkey>();
  if (!passkey) return false;
  const { rpID, origin } = relyingParty(request);
  try {
    const result = await verifyAuthenticationResponse({
      response,
      expectedChallenge: challenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      credential: {
        id: passkey.id,
        publicKey: Uint8Array.from(atob(passkey.public_key), (c) => c.charCodeAt(0)),
        counter: passkey.counter,
        transports: JSON.parse(passkey.transports),
      },
    });
    if (!result.verified) return false;
    await db.prepare("UPDATE passkeys SET counter = ?, last_used_at = datetime('now') WHERE id = ?")
      .bind(result.authenticationInfo.newCounter, passkey.id).run();
    return true;
  } catch (error) {
    console.warn('passkey login refused', error);
    return false;
  }
}

// ── Recovery codes: ten, single use, only their hashes stored ──

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 32 symbols, no 0/O/1/I
const normalise = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, '');

/** Replaces all the previous codes; the plain ones exist only in the return value. */
export async function createRecoveryCodes(db: D1Database): Promise<string[]> {
  const codes = Array.from({ length: 10 }, () => {
    const chars = Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => ALPHABET[b % 32]).join('');
    return `${chars.slice(0, 5)}-${chars.slice(5)}`;
  });
  const hashes = await Promise.all(codes.map((c) => hashToken(normalise(c))));
  await db.batch([
    db.prepare('DELETE FROM recovery_codes'),
    ...hashes.map((h) => db.prepare('INSERT INTO recovery_codes (code_hash) VALUES (?)').bind(h)),
  ]);
  return codes;
}

export async function useRecoveryCode(db: D1Database, code: string): Promise<boolean> {
  const result = await db.prepare('DELETE FROM recovery_codes WHERE code_hash = ?')
    .bind(await hashToken(normalise(code))).run();
  return result.meta.changes > 0;
}

export async function countRecoveryCodes(db: D1Database): Promise<number> {
  return (await db.prepare('SELECT COUNT(*) AS n FROM recovery_codes').first<{ n: number }>())?.n ?? 0;
}
