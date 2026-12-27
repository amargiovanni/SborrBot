-- Per-group AI switch and one row per AI request, for the panel statistics.
ALTER TABLE groups ADD COLUMN ai_enabled INTEGER NOT NULL DEFAULT 1;

CREATE TABLE IF NOT EXISTS ai_usage (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  telegram_chat_id TEXT NOT NULL,
  telegram_user_id TEXT NOT NULL,
  username TEXT,
  outcome TEXT NOT NULL, -- ok | quota | cap | error
  tokens_in INTEGER NOT NULL DEFAULT 0,
  tokens_out INTEGER NOT NULL DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_ai_usage_created ON ai_usage (created_at);
CREATE INDEX IF NOT EXISTS idx_ai_usage_user ON ai_usage (telegram_user_id);
