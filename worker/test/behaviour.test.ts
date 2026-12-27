import { env } from 'cloudflare:workers';
import { describe, it, expect, beforeEach } from 'vitest';
import { reply, calls } from './fetch-mock';
import { templateToV2 } from '../src/utils/markdown';
import { handleUpdate } from '../src/bot';
import { processScheduledMessages, BROADCAST_PER_RUN } from '../src/index';

const update = (text: string, userId = 7) => ({
  update_id: 1,
  message: { message_id: 1, from: { id: userId, first_name: 'Ugo' }, chat: { id: 55, type: 'group' }, text },
});

async function setConfig(key: string, value: string) {
  await env.DB.prepare('UPDATE bot_config SET value = ? WHERE key = ?').bind(value, key).run();
}

beforeEach(async () => {
  await env.DB.batch([
    env.DB.prepare('DELETE FROM command_logs'),
    env.DB.prepare('DELETE FROM broadcast_queue'),
    env.DB.prepare('DELETE FROM scheduled_messages'),
    env.DB.prepare('DELETE FROM groups'),
  ]);
  await setConfig('rate_limit_per_minute', '30');
  await setConfig('nsfw_default', 'true');
  await setConfig('audio_default', 'true');
});

describe('templateToV2', () => {
  it('keeps the formatting authored in the template and escapes the rest', () => {
    expect(templateToV2('*PROFILO DI {name}* (vero). _fine_', { name: 'm_r.' }))
      .toBe('*PROFILO DI m\\_r\\.* \\(vero\\)\\. _fine_');
  });
  it('treats unpaired or in-word markers as plain text', () => {
    expect(templateToV2('c***o 2*3 snake_case_name')).toBe('c\\*\\*\\*o 2\\*3 snake\\_case\\_name');
  });
  it('never lets a value open an entity', () => {
    expect(templateToV2('ciao {name}', { name: '*x*' })).toBe('ciao \\*x\\*');
  });
});

describe('panel settings', () => {
  it('ignores photo commands when NSFW is off', async () => {
    await setConfig('nsfw_default', 'false');
    await handleUpdate(update('tette'), env);
    expect(calls).toHaveLength(0);
  });
  it('ignores audio commands when audio is off', async () => {
    await setConfig('audio_default', 'false');
    await handleUpdate(update('germano mosconi'), env);
    expect(calls).toHaveLength(0);
  });
  it('stops answering a user over the per-minute limit, but not for privacy commands', async () => {
    await setConfig('rate_limit_per_minute', '1');
    reply();
    await handleUpdate(update('grazie'), env);
    reply(); // the telling off, once
    await handleUpdate(update('grazie'), env);
    await handleUpdate(update('grazie'), env);
    expect(calls).toHaveLength(2);
    reply();
    await handleUpdate(update('/mydata'), env);
    expect(calls).toHaveLength(3);
  });
});

describe('broadcast queue', () => {
  it('spreads a broadcast over several cron runs', async () => {
    const total = BROADCAST_PER_RUN + 3;
    await env.DB.batch(
      Array.from({ length: total }, (_, i) =>
        env.DB.prepare('INSERT INTO groups (telegram_chat_id) VALUES (?)').bind(String(-1000 - i))),
    );
    await env.DB.prepare(
      "INSERT INTO scheduled_messages (message_text, schedule_type, scheduled_at) VALUES ('ehi', 'once', '2000-01-01T00:00')",
    ).run();

    for (let i = 0; i < BROADCAST_PER_RUN; i++) reply();
    expect(await processScheduledMessages(env)).toBe(BROADCAST_PER_RUN);
    for (let i = 0; i < 3; i++) reply();
    expect(await processScheduledMessages(env)).toBe(3);
    expect(await processScheduledMessages(env)).toBe(0);
    expect(new Set(calls.map((c) => c.body.chat_id)).size).toBe(total);
  });
});

describe('nuovi trigger', () => {
  it('ogni categoria nuova ha almeno dieci frasi', async () => {
    const { results } = await env.DB.prepare(
      `SELECT c.slug, COUNT(t.id) AS n FROM categories c LEFT JOIN text_responses t ON t.category_id = c.id
       WHERE c.slug IN ('anti-inter','lunedi','venerdi','lavoro','soldi','alcol','calcetto','sesso','cesso','traffico','vegani','fantacalcio')
       GROUP BY c.id`
    ).all<{ slug: string; n: number }>();
    expect(results).toHaveLength(12);
    for (const row of results) expect(row.n, row.slug).toBeGreaterThanOrEqual(10);
  });
});
