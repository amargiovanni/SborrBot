// Database side of the AI features: per-group switches, usage rows, and the
// short-lived messages the newscast is made from.

export type AiSwitch = 'ai_enabled' | 'chatter_enabled' | 'tg_enabled';
export type AiKind = 'reply' | 'voice' | 'chime' | 'tg' | 'image';
export type AiOutcome = 'ok' | 'quota' | 'cap' | 'error';

const TG_COOLDOWN_MINUTES = 30;
const TG_MAX_LINES = 80;

// Private chats have no row: replies are on there, the rest is group only.
export async function getGroupAi(db: D1Database, chatId: string): Promise<{ ai: boolean; chatter: boolean; tg: boolean }> {
  const g = await db
    .prepare('SELECT ai_enabled, chatter_enabled, tg_enabled FROM groups WHERE telegram_chat_id = ?')
    .bind(chatId)
    .first<Record<AiSwitch, number>>();
  return { ai: g?.ai_enabled !== 0, chatter: g?.chatter_enabled === 1, tg: g?.tg_enabled === 1 };
}

export async function setGroupSwitch(db: D1Database, chatId: string, column: AiSwitch, on: boolean): Promise<void> {
  await db
    .prepare(`UPDATE groups SET ${column} = ?, updated_at = datetime('now') WHERE telegram_chat_id = ?`)
    .bind(on ? 1 : 0, chatId)
    .run();
  if (column === 'tg_enabled' && !on) {
    await db.prepare('DELETE FROM group_messages WHERE telegram_chat_id = ?').bind(chatId).run();
  }
}

export async function logAiUsage(
  db: D1Database,
  row: { chatId: string; userId: string; username: string | null; kind: AiKind; outcome: AiOutcome; tokensIn: number; tokensOut: number; neurons: number }
): Promise<void> {
  try {
    await db
      .prepare('INSERT INTO ai_usage (telegram_chat_id, telegram_user_id, username, kind, outcome, tokens_in, tokens_out, neurons) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(row.chatId, row.userId, row.username, row.kind, row.outcome, row.tokensIn, row.tokensOut, row.neurons)
      .run();
  } catch (e) {
    console.error('Failed to log AI usage:', e);
  }
}

// Claims the next uninvited reply atomically, so a busy chat gets at most one
// per pause.
export async function claimChime(db: D1Database, chatId: string, pauseHours: number): Promise<boolean> {
  const result = await db
    .prepare(
      `UPDATE groups SET last_chime_at = datetime('now')
       WHERE telegram_chat_id = ? AND chatter_enabled = 1 AND ai_enabled = 1
         AND (last_chime_at IS NULL OR last_chime_at <= datetime('now', ?))`
    )
    .bind(chatId, `-${Math.round(pauseHours * 60)} minutes`)
    .run();
  return result.meta.changes === 1;
}

export async function saveGroupMessage(db: D1Database, chatId: string, userId: string, name: string, text: string): Promise<void> {
  await db
    .prepare('INSERT INTO group_messages (telegram_chat_id, telegram_user_id, name, text) VALUES (?, ?, ?, ?)')
    .bind(chatId, userId, name.slice(0, 40), text.slice(0, 200))
    .run();
}

export async function newscastLines(db: D1Database, chatId: string): Promise<string[]> {
  const { results } = await db
    .prepare(
      `SELECT name, text FROM group_messages
       WHERE telegram_chat_id = ? AND created_at > datetime('now', '-24 hours') ORDER BY id DESC LIMIT ${TG_MAX_LINES}`
    )
    .bind(chatId)
    .all<{ name: string; text: string }>();
  return results.reverse().map((r) => `${r.name}: ${r.text}`);
}

export async function newscastRecently(db: D1Database, chatId: string): Promise<boolean> {
  const row = await db
    .prepare(
      `SELECT 1 AS x FROM ai_usage WHERE telegram_chat_id = ? AND kind = 'tg' AND outcome = 'ok'
       AND created_at > datetime('now', '-${TG_COOLDOWN_MINUTES} minutes')`
    )
    .bind(chatId)
    .first();
  return row !== null;
}

// Groups due for tonight's newscast, claimed one by one with last_tg_date.
export async function claimNewscasts(db: D1Database, today: string, minMessages: number, limit: number): Promise<string[]> {
  const { results } = await db
    .prepare(
      `SELECT g.telegram_chat_id AS id FROM groups g
       WHERE g.tg_enabled = 1 AND g.ai_enabled = 1 AND g.is_active = 1 AND g.is_banned = 0 AND g.gone_at IS NULL
         AND COALESCE(g.last_tg_date, '') != ?1
         AND (SELECT COUNT(*) FROM group_messages m WHERE m.telegram_chat_id = g.telegram_chat_id
              AND m.created_at > datetime('now', '-24 hours')) >= ?2
       LIMIT ?3`
    )
    .bind(today, minMessages, limit)
    .all<{ id: string }>();
  const claimed: string[] = [];
  for (const { id } of results) {
    const r = await db
      .prepare("UPDATE groups SET last_tg_date = ?1 WHERE telegram_chat_id = ?2 AND COALESCE(last_tg_date, '') != ?1")
      .bind(today, id)
      .run();
    if (r.meta.changes === 1) claimed.push(id);
  }
  return claimed;
}

export async function purgeGroupMessages(db: D1Database): Promise<void> {
  await db.prepare("DELETE FROM group_messages WHERE created_at <= datetime('now', '-24 hours')").run();
}
