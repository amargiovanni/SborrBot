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
  it('covers pictures, tells the offender off once, and leaves text alone', async () => {
    await env.DB.prepare("UPDATE bot_config SET value = '1' WHERE key = 'rate_limit_per_minute'").run();
    await env.DB.prepare('DELETE FROM media').run();
    await env.DB
      .prepare(
        "INSERT INTO media (category_id, r2_key, file_name, telegram_file_id) SELECT id, 'k', 'f.jpg', 'FILE' FROM categories WHERE slug = 'degrado'"
      )
      .run();
    reply(); // the picture
    reply(); // the telling off
    await say('degrado');
    await say('degrado');
    await say('degrado');
    expect(calls.map((c) => c.url.split('/').pop())).toEqual(['sendPhoto', 'sendMessage']);
    expect(calls[1].body.text).toContain('Ugo');
    reply();
    await say('grazie');
    expect(calls).toHaveLength(3);
  });
});
