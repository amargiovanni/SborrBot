import { env } from 'cloudflare:workers';
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { reply, calls } from './fetch-mock';
import { handleUpdate } from '../src/bot';
import { processNewscasts } from '../src/services/newscast';
import { WHISPER_MODEL } from '../src/services/ai';

const run = vi.fn();
const withAi = () => ({ ...env, AI: { run } });

const update = (message: Record<string, unknown>) => ({
  update_id: 1,
  message: { message_id: 9, from: { id: 7, first_name: 'Ugo' }, chat: { id: -55, type: 'group' }, ...message },
});
const voice = { file_id: 'abc', duration: 12 };
const toBot = { reply_to_message: { voice, from: { username: 'gigi', first_name: 'Gigi' } } };

const count = async (table: string) => (await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${table}`).first<{ n: number }>())!.n;
const enable = (column: string) =>
  env.DB.prepare(`INSERT INTO groups (telegram_chat_id, ${column}) VALUES ('-55', 1)`).run();

beforeEach(async () => {
  run.mockReset().mockImplementation(async (model: string) =>
    model === WHISPER_MODEL
      ? { text: 'stasera non vengo a calcetto', transcription_info: { duration: 60 } }
      : { response: 'Colpevole, porcoddio.', usage: { prompt_tokens: 200, completion_tokens: 40, neurons: 3 } });
  await env.DB.batch(['command_logs', 'groups', 'ai_usage', 'group_messages'].map((t) => env.DB.prepare(`DELETE FROM ${t}`)));
});
afterEach(() => vi.restoreAllMocks());

describe('voice trial', () => {
  it('transcribes and judges a voice note when someone tags the bot under it', async () => {
    reply(200, { ok: true, result: { file_path: 'voice/x.oga' } });
    reply(200, 'OGGDATA');
    reply();
    await handleUpdate(update({ text: '@SborrrrBot_bot', ...toBot }), withAi());
    expect(run.mock.calls.map((c) => c[0])[0]).toBe(WHISPER_MODEL);
    expect(run.mock.calls[1][1].messages.at(-1).content).toBe('Gigi: stasera non vengo a calcetto');
    const row = await env.DB.prepare('SELECT kind, neurons FROM ai_usage').first<{ kind: string; neurons: number }>();
    expect(row!.kind).toBe('voice');
    expect(row!.neurons).toBeCloseTo(49.63);
  });

  it('ignores voice notes nobody asked about', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.99); // no uninvited reply this time
    await handleUpdate(update({ voice }), withAi());
    expect(run).not.toHaveBeenCalled();
    expect(calls).toHaveLength(0);
  });
});

describe('butting in', () => {
  const chatter = () => handleUpdate(update({ text: 'domani porto io le pizze ragazzi' }), withAi());

  it('stays quiet where the group switched it off', async () => {
    await env.DB.prepare("INSERT INTO groups (telegram_chat_id, chatter_enabled) VALUES ('-55', 0)").run();
    vi.spyOn(Math, 'random').mockReturnValue(0);
    await chatter();
    expect(run).not.toHaveBeenCalled();
  });

  it('butts in once, then waits out the cooldown', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0);
    await enable('chatter_enabled');
    reply();
    await chatter();
    await chatter();
    expect(run).toHaveBeenCalledTimes(1);
    expect(calls).toHaveLength(1);
  });
});

describe('newscast', () => {
  it('keeps messages only where the newscast is on', async () => {
    await env.DB.prepare("INSERT INTO groups (telegram_chat_id, tg_enabled) VALUES ('-55', 0)").run();
    await handleUpdate(update({ text: 'oggi niente di nuovo ragazzi' }), withAi());
    expect(await count('group_messages')).toBe(0);
    await env.DB.prepare("UPDATE groups SET tg_enabled = 1 WHERE telegram_chat_id = '-55'").run();
    await handleUpdate(update({ text: 'oggi niente di nuovo ragazzi' }), withAi());
    expect(await count('group_messages')).toBe(1);
  });

  it('goes on air once in the evening, only with enough to say', async () => {
    await enable('tg_enabled');
    const say = () => env.DB.prepare("INSERT INTO group_messages (telegram_chat_id, telegram_user_id, name, text) VALUES ('-55','7','Ugo','cazzate')").run();
    for (let i = 0; i < 14; i++) await say();
    const evening = new Date('2026-12-27T19:05:00Z'); // 20:05 in Italy
    await processNewscasts(withAi(), evening);
    expect(run).not.toHaveBeenCalled();
    await say();
    await processNewscasts(withAi(), new Date('2026-12-27T15:00:00Z'));
    expect(run).not.toHaveBeenCalled();
    reply();
    await processNewscasts(withAi(), evening);
    await processNewscasts(withAi(), evening);
    expect(run).toHaveBeenCalledTimes(1);
    expect(calls).toHaveLength(1);
  });

  it('forgets everything when the group switches it off', async () => {
    await enable('tg_enabled');
    await handleUpdate(update({ text: 'una cosa che ho detto' }), withAi());
    reply();
    await handleUpdate(update({ text: '/tg off' }), withAi());
    expect(await count('group_messages')).toBe(0);
  });
});
