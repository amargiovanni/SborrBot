-- Chats the bot can no longer write to (kicked, deleted, not found). Kept apart
-- from is_active, which is the group's own pause switch.
ALTER TABLE groups ADD COLUMN gone_at TEXT;
ALTER TABLE groups ADD COLUMN checked_at TEXT;
