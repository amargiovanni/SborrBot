import { env } from 'cloudflare:workers';
import { describe, it, expect } from 'vitest';
import { reply, calls } from './fetch-mock';
import { handleUpdate } from '../src/bot';

const say = (text: string) =>
  handleUpdate(
    { update_id: 1, message: { message_id: 3, text, from: { id: 99, first_name: 'Ugo' }, chat: { id: -77, type: 'group' } } },
    env
  );

describe('per-minute limit', () => {
  it('tells the offender off once, and leaves ordinary chat alone', async () => {
    await env.DB.prepare("UPDATE bot_config SET value = '1' WHERE key = 'rate_limit_per_minute'").run();
    await env.DB
      .prepare("INSERT INTO command_logs (telegram_chat_id, telegram_user_id, command_type, command) VALUES ('-77', '99', 'keyword', 'x')")
      .run();
    await say('domani porto le chiavi');
    expect(calls).toHaveLength(0);
    reply();
    await say('insulta Mario');
    await say('insulta Mario');
    expect(calls).toHaveLength(1);
    expect(calls[0].body.text).toContain('Ugo');
  });
});
