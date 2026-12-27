-- Deliveries still to be sent for a scheduled message. A broadcast is queued
-- once and drained a few chats per cron run, so it stays under the 50
-- subrequests a Workers Free invocation is allowed.
CREATE TABLE IF NOT EXISTS broadcast_queue (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  message_text TEXT NOT NULL,
  chat_id TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);
