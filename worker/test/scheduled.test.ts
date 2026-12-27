import { env } from 'cloudflare:workers';
import { createScheduledController, createExecutionContext, waitOnExecutionContext } from 'cloudflare:test';
import { describe, it, expect, beforeEach } from 'vitest';
import { reply } from './fetch-mock';
import worker, { processScheduledMessages } from '../src/index';
import { getDueScheduledMessages } from '../src/services/db';
import { romeTime } from '../src/utils/time';


beforeEach(async () => {
  await env.DB.prepare('DELETE FROM scheduled_messages').run();
  await env.DB.prepare('DELETE FROM groups').run();
});

function currentHHMM(): string {
  return romeTime(new Date()).time;
}

describe('scheduled()', () => {
  it('broadcasts a due daily message once per active group on the minute cron', async () => {
    await env.DB.prepare(
      "INSERT INTO groups (telegram_chat_id, is_active, is_banned) VALUES ('-100', 1, 0), ('-200', 1, 0), ('-300', 0, 0)"
    ).run();
    await env.DB.prepare(
      "INSERT INTO scheduled_messages (message_text, target_group_id, schedule_type, scheduled_at) VALUES ('buongiorno stronzi', NULL, 'daily', ?)"
    ).bind(currentHHMM()).run();

    // Exactly two active groups → exactly two sendMessage calls.
    for (let i = 0; i < 2; i++) {
      reply(200, { ok: true, result: {} });
    }

    const ctrl = createScheduledController({ cron: '* * * * *' });
    const ctx = createExecutionContext();
    // createScheduledController returns a ScheduledController, which is what
    // the runtime actually passes to `scheduled()` — the handler's parameter
    // is typed ScheduledEvent for backwards compatibility, so the two don't
    // structurally match and the call needs an explicit cast here.
    await worker.scheduled(ctrl as unknown as ScheduledEvent, env, ctx);
    await waitOnExecutionContext(ctx);

    const row = await env.DB.prepare('SELECT last_sent_at FROM scheduled_messages').first<{ last_sent_at: string | null }>();
    expect(row!.last_sent_at).not.toBeNull();
    // fetch-mock's afterEach proves exactly 2 calls happened.
  });

  it('does NOT broadcast on the daily purge cron', async () => {
    await env.DB.prepare(
      "INSERT INTO groups (telegram_chat_id, is_active, is_banned) VALUES ('-100', 1, 0)"
    ).run();
    await env.DB.prepare(
      "INSERT INTO scheduled_messages (message_text, target_group_id, schedule_type, scheduled_at) VALUES ('doppione', NULL, 'daily', ?)"
    ).bind(currentHHMM()).run();

    // No reply registered: any telegram call would throw (unexpected fetch).
    const ctrl = createScheduledController({ cron: '0 3 * * *' });
    const ctx = createExecutionContext();
    await worker.scheduled(ctrl as unknown as ScheduledEvent, env, ctx);
    await waitOnExecutionContext(ctx);

    const row = await env.DB.prepare('SELECT last_sent_at FROM scheduled_messages').first<{ last_sent_at: string | null }>();
    expect(row!.last_sent_at).toBeNull();
  });

  it('claims a due message at most once across overlapping cron runs', async () => {
    await env.DB.prepare(
      "INSERT INTO groups (telegram_chat_id, is_active, is_banned) VALUES ('-100', 1, 0)"
    ).run();
    await env.DB.prepare(
      "INSERT INTO scheduled_messages (message_text, target_group_id, schedule_type, scheduled_at) VALUES ('una volta sola', NULL, 'daily', ?)"
    ).bind(currentHHMM()).run();

    // Only one sendMessage reply registered: a second run claiming and
    // broadcasting again would exhaust it and fail as an unexpected fetch.
    reply(200, { ok: true, result: {} });

    const firstSent = await processScheduledMessages(env);
    expect(firstSent).toBe(1);

    const secondSent = await processScheduledMessages(env);
    expect(secondSent).toBe(0);
  });
});

describe('orari italiani', () => {
  async function add(type: string, at: string, day: number | null = null) {
    await env.DB.prepare('INSERT INTO scheduled_messages (message_text, schedule_type, scheduled_at, day_of_week) VALUES (?, ?, ?, ?)')
      .bind('x', type, at, day)
      .run();
  }
  const due = async (utc: string) => (await getDueScheduledMessages(env.DB, new Date(utc))).length;

  it('segue l’ora solare e l’ora legale', async () => {
    await add('daily', '08:15');
    expect(await due('2026-12-27T07:15:00Z')).toBe(1);
    expect(await due('2027-07-01T06:15:00Z')).toBe(1);
    expect(await due('2027-07-01T07:15:00Z')).toBe(0);
  });

  it('usa il giorno della settimana italiano, anche a cavallo di mezzanotte', async () => {
    await add('weekly', '00:30', 1); // lunedì
    expect(await due('2026-12-27T23:30:00Z')).toBe(1);
  });

  it('confronta i messaggi una tantum con l’ora italiana', async () => {
    await add('once', '2026-12-27T09:00');
    expect(await due('2026-12-27T07:59:00Z')).toBe(0);
    expect(await due('2026-12-27T08:00:00Z')).toBe(1);
  });

  it('non perde l’ora saltata quando scatta l’ora legale', async () => {
    await add('daily', '02:30');
    // 28/03/2027: dalle 01:59 si passa alle 03:00.
    expect(await due('2027-03-28T01:00:00Z')).toBe(1);
  });

  it('non manda due volte nell’ora ripetuta d’autunno', async () => {
    await add('daily', '02:30');
    const first = new Date('2027-10-31T00:30:00Z');
    expect(await processScheduledMessages(env, first)).toBe(0);
    expect(await due('2027-10-31T01:30:00Z')).toBe(0);
  });
});
