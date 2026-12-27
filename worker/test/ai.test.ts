import { env } from 'cloudflare:workers';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { reply, calls } from './fetch-mock';
import { handleUpdate } from '../src/bot';
import { quotaResetLabel } from '../src/services/ai';

const run = vi.fn();
const withAi = () => ({ ...env, AI: { run } });

const update = (text: string, extra: Record<string, unknown> = {}) => ({
  update_id: 1,
  message: { message_id: 9, from: { id: 7, first_name: 'Ugo' }, chat: { id: -55, type: 'group' }, text, ...extra },
});

beforeEach(async () => {
  vi.spyOn(Math, 'random').mockReturnValue(0.99); // no uninvited replies here
  run.mockReset().mockResolvedValue({ choices: [{ message: { content: 'Ma vaffanculo, Ugo.' } }] });
  await env.DB.batch([
    env.DB.prepare('DELETE FROM command_logs'),
    env.DB.prepare('DELETE FROM groups'),
    env.DB.prepare('DELETE FROM ai_usage'),
    env.DB.prepare("UPDATE bot_config SET value = 'true' WHERE key = 'ai_replies'"),
  ]);
});

describe('AI replies', () => {
  it('answers a mention with the model and replies to the message', async () => {
    reply();
    await handleUpdate(update('@SborrrrBot_bot chi vince lo scudetto secondo te?'), withAi());
    expect(run).toHaveBeenCalledTimes(1);
    expect(run.mock.calls[0][1].messages.at(-1).content).toBe('Ugo: chi vince lo scudetto secondo te?');
    expect(calls).toHaveLength(1);
  });

  it('keeps the thread when someone replies to the bot', async () => {
    reply();
    await handleUpdate(
      update('e allora perché lo dici a me?', { reply_to_message: { text: 'Sei un cesso', from: { username: 'SborrrrBot_bot' } } }),
      withAi(),
    );
    expect(run.mock.calls[0][1].messages[1]).toEqual({ role: 'assistant', content: 'Sei un cesso' });
  });

  it('stays out of messages not aimed at it', async () => {
    await handleUpdate(update('stasera che si fa ragazzi?'), withAi());
    expect(run).not.toHaveBeenCalled();
    expect(calls).toHaveLength(0);
  });

  it('still runs explicit commands behind a mention', async () => {
    reply();
    await handleUpdate(update('@SborrrrBot_bot insulta Gigi Proietti'), withAi());
    expect(run).not.toHaveBeenCalled();
    expect(calls).toHaveLength(1);
  });

  it('falls back to a canned insult when the model fails', async () => {
    run.mockRejectedValue(new Error('boom'));
    reply();
    await handleUpdate(update('sborrbot dimmi qualcosa di intelligente adesso'), withAi());
    expect(calls).toHaveLength(1);
  });

  it('says it is out of fuel when the daily allowance is spent', async () => {
    run.mockRejectedValue(new Error('3036: You have used up your daily free allocation of 10,000 neurons'));
    reply();
    await handleUpdate(update('sborrbot dimmi qualcosa di intelligente adesso'), withAi());
    expect(calls).toHaveLength(1);
    expect(JSON.stringify(calls[0])).toMatch(/di notte/);
  });

  it('names the reset time in Italian time, summer included', () => {
    expect(quotaResetLabel(new Date('2026-12-27T10:00:00Z'))).toBe("all'una di notte");
    expect(quotaResetLabel(new Date('2027-07-01T10:00:00Z'))).toBe('alle due di notte');
  });

  it('records who asked and what it cost', async () => {
    run.mockResolvedValue({ response: 'Vaffanculo.', usage: { prompt_tokens: 250, completion_tokens: 60 } });
    reply();
    await handleUpdate(update('@SborrrrBot_bot che ne pensi di questa cosa?'), withAi());
    const row = await env.DB.prepare('SELECT telegram_chat_id, outcome, tokens_in, tokens_out FROM ai_usage').first();
    expect(row).toEqual({ telegram_chat_id: '-55', outcome: 'ok', tokens_in: 250, tokens_out: 60 });
  });

  it('can be switched off and on again by the group', async () => {
    reply();
    await handleUpdate(update('/ai@SborrrrBot_bot off'), withAi());
    await handleUpdate(update('@SborrrrBot_bot che ne pensi di questa cosa?'), withAi());
    expect(run).not.toHaveBeenCalled();
    expect(calls).toHaveLength(1);
    reply();
    reply();
    await handleUpdate(update('/ai on'), withAi());
    await handleUpdate(update('@SborrrrBot_bot che ne pensi di questa cosa?'), withAi());
    expect(run).toHaveBeenCalledTimes(1);
  });

  it('can be switched off from the panel', async () => {
    await env.DB.prepare("UPDATE bot_config SET value = 'false' WHERE key = 'ai_replies'").run();
    await handleUpdate(update('@SborrrrBot_bot che ne pensi di questa cosa?'), withAi());
    expect(run).not.toHaveBeenCalled();
  });

  it('never attacks or eggs on someone talking about self-harm', async () => {
    run.mockResolvedValue({ response: 'Ma vatti a sparare' });
    reply();
    await handleUpdate(update('@SborrrrBot_bot non ce la faccio, voglio farla finita'), withAi());
    expect(run.mock.calls[0][1].messages[0].content).toContain('NIENTE insulti');
    expect(calls).toHaveLength(1);
    expect(JSON.stringify(calls[0])).not.toContain('sparare');
  });

  it('sends no triggers on a self-harm message not aimed at it', async () => {
    await handleUpdate(update('sto male, voglio morire'), withAi());
    expect(run).not.toHaveBeenCalled();
    expect(calls).toHaveLength(0);
  });
});
