-- Newscast and uninvited replies on everywhere; groups can still switch them off.
UPDATE groups SET chatter_enabled = 1, tg_enabled = 1;

-- Both editable from the panel.
INSERT OR IGNORE INTO bot_config (key, value) VALUES ('tg_time', '20:00');
INSERT OR IGNORE INTO bot_config (key, value) VALUES ('chime_pause_hours', '2');
