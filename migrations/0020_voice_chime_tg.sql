-- Uninvited replies, voice notes and the group newscast. Both new switches are
-- off until the group (or the panel) turns them on.
ALTER TABLE groups ADD COLUMN chatter_enabled INTEGER NOT NULL DEFAULT 0;
ALTER TABLE groups ADD COLUMN tg_enabled INTEGER NOT NULL DEFAULT 0;
ALTER TABLE groups ADD COLUMN last_chime_at TEXT;
ALTER TABLE groups ADD COLUMN last_tg_date TEXT;

ALTER TABLE ai_usage ADD COLUMN kind TEXT NOT NULL DEFAULT 'reply'; -- reply | voice | chime | tg
ALTER TABLE ai_usage ADD COLUMN neurons REAL NOT NULL DEFAULT 0;
UPDATE ai_usage SET neurons = (tokens_in * 9091 + tokens_out * 27273) / 1000000.0;

-- Kept at most 24 hours, only for groups with the newscast on.
CREATE TABLE IF NOT EXISTS group_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  telegram_chat_id TEXT NOT NULL,
  telegram_user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  text TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_group_messages_chat ON group_messages (telegram_chat_id, id);
CREATE INDEX IF NOT EXISTS idx_group_messages_created ON group_messages (created_at);
