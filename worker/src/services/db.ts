import { romeTime } from '../utils/time';
export async function getRandomTextResponse(db: D1Database, categorySlug: string): Promise<string | null> {
  const result = await db
    .prepare(
      `SELECT tr.content FROM text_responses tr
       JOIN categories c ON c.id = tr.category_id
       WHERE c.slug = ? AND tr.is_active = 1 AND c.is_active = 1
       ORDER BY RANDOM() LIMIT 1`
    )
    .bind(categorySlug)
    .first<{ content: string }>();
  return result?.content ?? null;
}

export async function getMultipleRandomTextResponses(db: D1Database, categorySlug: string, count: number): Promise<string[]> {
  const result = await db
    .prepare(
      `SELECT tr.content FROM text_responses tr
       JOIN categories c ON c.id = tr.category_id
       WHERE c.slug = ? AND tr.is_active = 1 AND c.is_active = 1
       ORDER BY RANDOM() LIMIT ?`
    )
    .bind(categorySlug, count)
    .all<{ content: string }>();
  return result.results.map(r => r.content);
}

export async function getRandomMedia(db: D1Database, categorySlug: string): Promise<{
  r2_key: string;
  file_name: string;
  mime_type: string | null;
  telegram_file_id: string | null;
  caption: string | null;
  id: number;
} | null> {
  return db
    .prepare(
      `SELECT m.id, m.r2_key, m.file_name, m.mime_type, m.telegram_file_id, m.caption
       FROM media m
       JOIN categories c ON c.id = m.category_id
       WHERE c.slug = ? AND m.is_active = 1 AND c.is_active = 1
       ORDER BY RANDOM() LIMIT 1`
    )
    .bind(categorySlug)
    .first();
}

export async function updateTelegramFileId(db: D1Database, mediaId: number, fileId: string): Promise<void> {
  await db.prepare('UPDATE media SET telegram_file_id = ? WHERE id = ?').bind(fileId, mediaId).run();
}

export async function isGroupActive(db: D1Database, chatId: string): Promise<boolean> {
  const group = await db
    .prepare('SELECT is_active, is_banned FROM groups WHERE telegram_chat_id = ?')
    .bind(chatId)
    .first<{ is_active: number; is_banned: number }>();
  if (!group) return true; // New groups are active by default
  return group.is_active === 1 && group.is_banned === 0;
}

export async function setGroupActive(db: D1Database, chatId: string, active: boolean): Promise<void> {
  await db
    .prepare(
      `INSERT INTO groups (telegram_chat_id, is_active, chatter_enabled, tg_enabled) VALUES (?, ?, 1, 1)
       ON CONFLICT(telegram_chat_id) DO UPDATE SET is_active = ?, gone_at = NULL, updated_at = datetime('now')`
    )
    .bind(chatId, active ? 1 : 0, active ? 1 : 0)
    .run();
}

export async function ensureGroup(db: D1Database, chatId: string, title: string | null): Promise<void> {
  await db
    .prepare(
      `INSERT INTO groups (telegram_chat_id, title, chatter_enabled, tg_enabled) VALUES (?, ?, 1, 1)
       ON CONFLICT(telegram_chat_id) DO UPDATE SET title = COALESCE(?, title), gone_at = NULL, updated_at = datetime('now')`
    )
    .bind(chatId, title, title)
    .run();
}

export async function logCommand(
  db: D1Database,
  chatId: string,
  userId: string,
  username: string | null,
  commandType: string,
  command: string,
  target: string | null,
  responseType: string | null
): Promise<void> {
  await db
    .prepare(
      `INSERT INTO command_logs (telegram_chat_id, telegram_user_id, username, command_type, command, target, response_type)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(chatId, userId, username, commandType, command, target, responseType)
    .run();
}

export async function getTwoRandomGroupUsers(db: D1Database, chatId: string): Promise<[string, string]> {
  const result = await db
    .prepare(
      `SELECT username FROM command_logs
       WHERE telegram_chat_id = ? AND username IS NOT NULL
       GROUP BY telegram_user_id ORDER BY RANDOM() LIMIT 2`
    )
    .bind(chatId)
    .all<{ username: string }>();
  const users = result.results.map(r => r.username);
  return [users[0] ?? 'Tizio', users[1] ?? 'Caio'];
}

export async function getRandomGroupUser(db: D1Database, chatId: string, excludeUserId: string): Promise<string | null> {
  const result = await db
    .prepare(
      `SELECT username FROM command_logs
       WHERE telegram_chat_id = ? AND username IS NOT NULL AND telegram_user_id != ?
       GROUP BY telegram_user_id ORDER BY RANDOM() LIMIT 1`
    )
    .bind(chatId, excludeUserId)
    .first<{ username: string }>();
  return result?.username ?? null;
}

export async function getCategoryList(db: D1Database, type: string): Promise<{ slug: string; name: string }[]> {
  const result = await db
    .prepare('SELECT slug, name FROM categories WHERE type = ? AND is_active = 1 ORDER BY name')
    .bind(type)
    .all<{ slug: string; name: string }>();
  return result.results;
}

export async function getUserStats(db: D1Database, userId: string): Promise<{
  totalCommands: number;
  firstSeen: string | null;
  lastSeen: string | null;
} | null> {
  const result = await db
    .prepare(
      `SELECT COUNT(*) as total_commands,
              MIN(created_at) as first_seen,
              MAX(created_at) as last_seen
       FROM command_logs WHERE telegram_user_id = ?`
    )
    .bind(userId)
    .first<{ total_commands: number; first_seen: string | null; last_seen: string | null }>();
  if (!result || result.total_commands === 0) return null;
  return {
    totalCommands: result.total_commands,
    firstSeen: result.first_seen,
    lastSeen: result.last_seen,
  };
}

export async function deleteUserData(db: D1Database, userId: string): Promise<number> {
  await db.prepare('DELETE FROM ai_usage WHERE telegram_user_id = ?').bind(userId).run();
  await db.prepare('DELETE FROM group_messages WHERE telegram_user_id = ?').bind(userId).run();
  const result = await db
    .prepare('DELETE FROM command_logs WHERE telegram_user_id = ?')
    .bind(userId)
    .run();
  return result.meta.changes ?? 0;
}

export async function purgeOldLogs(db: D1Database, retentionDays: number): Promise<number> {
  await db.prepare("DELETE FROM ai_usage WHERE created_at <= datetime('now', ? || ' days')").bind(-retentionDays).run();
  const result = await db
    .prepare("DELETE FROM command_logs WHERE created_at <= datetime('now', ? || ' days')")
    .bind(-retentionDays)
    .run();
  return result.meta.changes ?? 0;
}

// --- Scheduled Messages ---

interface ScheduledMessage {
  id: number;
  message_text: string;
  target_group_id: string | null;
  schedule_type: string;
  scheduled_at: string;
  day_of_week: number | null;
}

// scheduled_at, day_of_week and last_sent_at are all Italian time (utils/time.ts).
export async function getDueScheduledMessages(db: D1Database, now = new Date()): Promise<ScheduledMessage[]> {
  const current = romeTime(now);
  const previous = romeTime(new Date(now.getTime() - 60_000));
  // Recurring messages match the current minute. When the clock jumps forward
  // the skipped hour matches too, so a 02:30 message is not lost that night.
  const after = previous.date === current.date ? previous.time : current.time;
  const inMinute = '(scheduled_at = ?1 OR (scheduled_at > ?2 AND scheduled_at < ?1))';
  const notToday = '(last_sent_at IS NULL OR DATE(last_sent_at) < ?3)';

  // Once: scheduled_at <= now and not yet sent
  const once = await db.prepare(
    `SELECT * FROM scheduled_messages
     WHERE is_active = 1 AND schedule_type = 'once'
     AND scheduled_at <= ? AND last_sent_at IS NULL`
  ).bind(`${current.date}T${current.time}`).all<ScheduledMessage>();

  const recurring = await db.prepare(
    `SELECT * FROM scheduled_messages
     WHERE is_active = 1
     AND (schedule_type = 'daily' OR (schedule_type = 'weekly' AND day_of_week = ?4))
     AND ${inMinute} AND ${notToday}`
  ).bind(current.time, after, current.date, current.day).all<ScheduledMessage>();

  return [...(once.results ?? []), ...(recurring.results ?? [])];
}

// Atomically claims a due scheduled message so overlapping cron isolates that
// both read the due list cannot both send it: only the isolate whose UPDATE
// actually matches a row (last_sent_at still NULL, or last sent before today)
// owns the send. The WHERE clause mirrors getDueScheduledMessages' "not sent
// yet" condition, so a claim can only ever succeed once per due window.
export async function claimScheduledMessage(db: D1Database, id: number, deactivate: boolean, now = new Date()): Promise<boolean> {
  const { date, time } = romeTime(now);
  const result = await db
    .prepare(
      `UPDATE scheduled_messages SET last_sent_at = ?1${deactivate ? ', is_active = 0' : ''}
       WHERE id = ?2 AND (last_sent_at IS NULL OR DATE(last_sent_at) < ?3)`
    )
    .bind(`${date} ${time}`, id, date)
    .run();
  return result.meta.changes === 1;
}

// --- Panel settings ---

export async function getBotSettings(db: D1Database): Promise<{ photos: boolean; audio: boolean; ai: boolean; perMinute: number; tgTime: string; chimeHours: number; imagesPerDay: number; tgMinMessages: number }> {
  const { results } = await db.prepare('SELECT key, value FROM bot_config').all<{ key: string; value: string }>();
  const config = new Map(results.map((r) => [r.key, r.value]));
  const tgTime = config.get('tg_time') ?? '';
  const hours = Number(config.get('chime_pause_hours') || NaN);
  return {
    photos: config.get('nsfw_default') !== 'false',
    audio: config.get('audio_default') !== 'false',
    ai: config.get('ai_replies') !== 'false',
    perMinute: Number(config.get('rate_limit_per_minute')) || 0, // 0: no limit
    tgTime: /^([01]\d|2[0-3]):[0-5]\d$/.test(tgTime) ? tgTime : '20:00', // Italian time
    chimeHours: hours >= 0 ? hours : 2,
    imagesPerDay: Number(config.get('images_per_day')) || 0,
    tgMinMessages: Math.max(3, Number(config.get('tg_min_messages')) || 5), // fewer than 3 is no news
  };
}

export async function countRecentCommands(db: D1Database, userId: string): Promise<number> {
  const row = await db
    .prepare("SELECT COUNT(*) AS n FROM command_logs WHERE telegram_user_id = ? AND (response_type = 'photo' OR command = 'ai') AND created_at > datetime('now', '-60 seconds')")
    .bind(userId)
    .first<{ n: number }>();
  return row?.n ?? 0;
}

export async function warnedRecently(db: D1Database, userId: string): Promise<boolean> {
  const row = await db
    .prepare("SELECT 1 AS x FROM command_logs WHERE telegram_user_id = ? AND command = 'ratelimit' AND created_at > datetime('now', '-60 seconds')")
    .bind(userId)
    .first();
  return row !== null;
}

export async function countAiRepliesToday(db: D1Database, userId: string): Promise<number> {
  const row = await db
    .prepare("SELECT COUNT(*) AS n FROM command_logs WHERE telegram_user_id = ? AND command = 'ai' AND created_at > datetime('now', '-1 day')")
    .bind(userId)
    .first<{ n: number }>();
  return row?.n ?? 0;
}

// --- Broadcast queue ---

export async function enqueueBroadcast(db: D1Database, text: string, targetChatId: string | null): Promise<void> {
  const insert = 'INSERT INTO broadcast_queue (message_text, chat_id) ';
  await (targetChatId
    ? db.prepare(`${insert}VALUES (?, ?)`).bind(text, targetChatId)
    : db.prepare(`${insert}SELECT ?, telegram_chat_id FROM groups WHERE is_active = 1 AND is_banned = 0 AND gone_at IS NULL`).bind(text)
  ).run();
}

// Removes and returns the oldest deliveries in one statement, so overlapping
// cron runs cannot take the same row. A delivery that then fails is dropped.
export async function takeDeliveries(db: D1Database, limit: number): Promise<{ chat_id: string; message_text: string }[]> {
  const { results } = await db
    .prepare('DELETE FROM broadcast_queue WHERE id IN (SELECT id FROM broadcast_queue ORDER BY id LIMIT ?) RETURNING chat_id, message_text')
    .bind(limit)
    .all<{ chat_id: string; message_text: string }>();
  return results;
}
