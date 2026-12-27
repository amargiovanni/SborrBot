-- How many messages in 24 hours a group needs before the evening newscast goes
-- out. 15 was too high for these chats: on the first night nobody got there.
INSERT OR IGNORE INTO bot_config (key, value) VALUES ('tg_min_messages', '5');
