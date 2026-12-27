// Finds the groups the bot can no longer reach, without writing to them, so
// announcements and newscasts skip the dead ones.
import { Env } from '../types';
import { TelegramApi } from './telegram';

const PER_RUN = 5; // cron invocations have few subrequests to spare
const RECHECK_AFTER = '-7 days';
const GONE = /chat not found|bot was kicked|chat was deleted|bot is not a member|upgraded to a supergroup/i;

export const isGone = (description: string | undefined): boolean => GONE.test(description ?? '');

export async function markGone(db: D1Database, chatId: string): Promise<void> {
  await db.prepare("UPDATE groups SET gone_at = datetime('now') WHERE telegram_chat_id = ? AND gone_at IS NULL").bind(chatId).run();
}

export async function checkReachability(env: Env, api = new TelegramApi(env.BOT_TOKEN)): Promise<void> {
  const { results } = await env.DB
    .prepare(
      `SELECT telegram_chat_id AS id FROM groups
       WHERE gone_at IS NULL AND telegram_chat_id LIKE '-%'
         AND (checked_at IS NULL OR checked_at < datetime('now', ?))
       ORDER BY checked_at LIMIT ${PER_RUN}`
    )
    .bind(RECHECK_AFTER)
    .all<{ id: string }>();
  if (!results.length) return;

  const botId = Number(env.BOT_TOKEN.split(':')[0]);
  const updates = [];
  for (const { id } of results) {
    let gone = false;
    try {
      const res = await api.getChatMember(id, botId);
      const status = (res.result as { status?: string } | undefined)?.status;
      gone = res.ok ? status === 'left' || status === 'kicked' : isGone(res.description);
    } catch (e) {
      console.error('Reachability check failed:', e instanceof Error ? e.message : e);
    }
    updates.push(
      env.DB
        .prepare("UPDATE groups SET checked_at = datetime('now'), gone_at = CASE WHEN ? THEN datetime('now') END WHERE telegram_chat_id = ?")
        .bind(gone ? 1 : 0, id)
    );
  }
  await env.DB.batch(updates);
}
