import { env } from 'cloudflare:workers';
import { describe, it, expect } from 'vitest';
import { reply, calls } from './fetch-mock';
import { checkReachability } from '../src/services/reachability';
import { ensureGroup } from '../src/services/db';

const gone = async (id: string) =>
  (await env.DB.prepare('SELECT gone_at FROM groups WHERE telegram_chat_id = ?').bind(id).first<{ gone_at: string | null }>())!.gone_at;

describe('unreachable groups', () => {
  it('marks dead chats without writing to them, and revives them when they speak', async () => {
    await env.DB.prepare('DELETE FROM groups').run();
    await env.DB.prepare("INSERT INTO groups (telegram_chat_id) VALUES ('-1'), ('-2')").run();
    reply(200, { ok: false, error_code: 400, description: 'Bad Request: chat not found' });
    reply(200, { ok: true, result: { status: 'member' } });
    await checkReachability(env);
    await checkReachability(env); // both checked: nothing to do for a week
    expect(calls.map((c) => c.url.split('/').pop())).toEqual(['getChatMember', 'getChatMember']);
    const dead = String(calls[0].body.chat_id);
    expect(await gone(dead)).not.toBeNull();
    expect(await gone(dead === '-1' ? '-2' : '-1')).toBeNull();
    await ensureGroup(env.DB, dead, 'torno');
    expect(await gone(dead)).toBeNull();
  });
});
