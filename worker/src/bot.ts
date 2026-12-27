import { Env } from './types';
import { TelegramApi } from './services/telegram';
import { checkGroup } from './middleware/group-check';
import { logBotCommand } from './middleware/logger';
import { handleSlashCommand } from './commands/slash';
import { handleTextCommand } from './commands/text';
import { handleMediaCommand } from './commands/media';
import { handleStickerCommand } from './commands/sticker';
import { handleControlCommand } from './commands/control';
import { getRandomTextResponse, getBotSettings, countRecentCommands, countAiRepliesToday, isGroupAiEnabled, logAiUsage } from './services/db';
import { JUVE_PATTERN, LAMENTI_PATTERN, BESTEMMIA_PATTERN, NAPOLI_PATTERN, CALCIO_PATTERN, EX_PATTERN, TERAPIA_PATTERN, isCapslock } from './patterns';
import { templateToV2 } from './utils/markdown';
import { addressed, generateReply, isCommand, isSelfHarm, quotaResetLabel, AI_DAILY_PER_USER, OUT_OF_QUOTA } from './services/ai';

interface TelegramUpdate {
  update_id: number;
  message?: TelegramMessage;
  inline_query?: any;
}

interface TelegramMessage {
  message_id: number;
  from?: { id: number; username?: string; first_name?: string };
  chat: { id: number; type: string; title?: string };
  text?: string;
  reply_to_message?: { text?: string; from?: { username?: string } };
}

async function triggerAutoReaction(text: string, chatId: string, messageId: number, api: TelegramApi): Promise<void> {
  if (JUVE_PATTERN.test(text)) {
    await api.setMessageReaction(chatId, messageId, '\uD83D\uDCA9');
  } else if (LAMENTI_PATTERN.test(text)) {
    await api.setMessageReaction(chatId, messageId, '\uD83E\uDD23');
  } else if (BESTEMMIA_PATTERN.test(text)) {
    await api.setMessageReaction(chatId, messageId, '\uD83D\uDE31');
  } else if (NAPOLI_PATTERN.test(text)) {
    await api.setMessageReaction(chatId, messageId, '\uD83C\uDF55');
  } else if (CALCIO_PATTERN.test(text)) {
    await api.setMessageReaction(chatId, messageId, '\uD83E\uDD21');
  } else if (EX_PATTERN.test(text)) {
    await api.setMessageReaction(chatId, messageId, '\uD83D\uDC94');
  } else if (TERAPIA_PATTERN.test(text)) {
    await api.setMessageReaction(chatId, messageId, '\uD83E\uDDE0');
  }
}

export async function handleUpdate(update: TelegramUpdate, env: Env): Promise<void> {
  const message = update.message;
  if (!message?.text) return;

  const chatId = String(message.chat.id);
  const userId = String(message.from?.id ?? 0);
  const username = message.from?.username ?? null;
  const text = message.text.trim();
  const chatType = message.chat.type;
  const chatTitle = message.chat.title ?? null;

  const api = new TelegramApi(env.BOT_TOKEN);

  // Control commands work even when paused
  const controlResult = await handleControlCommand(text, chatId, env, api);
  if (controlResult.handled) {
    await logBotCommand(env.DB, chatId, userId, username, 'control', controlResult.command!, null, 'text');
    return;
  }

  // Check if bot is active in this group
  const { active } = await checkGroup(env.DB, chatId, chatType, chatTitle);
  if (!active) return;

  // Per-user limit from the panel. Slash commands stay available: they carry
  // the GDPR rights (/mydata, /deleteme).
  const settings = await getBotSettings(env.DB);
  if (settings.perMinute > 0 && !text.startsWith('/') && (await countRecentCommands(env.DB, userId)) >= settings.perMinute) return;

  const senderName = message.from?.first_name ?? message.from?.username ?? 'Tizio';
  const repliedTo = message.reply_to_message?.from?.username;
  const { direct, prompt } = addressed(text, chatType, repliedTo);
  const harm = !text.startsWith('/') && isSelfHarm(text);

  // Answers a message aimed at the bot with the model; canned phrases cover a
  // spent allowance, errors and the per-user cap.
  const answerWithAi = async () => {
    if (!settings.ai || !env.AI || !(await isGroupAiEnabled(env.DB, chatId))) return;
    let usage: { in: number; out: number } | null = null;
    let capped = false;
    let reply: string | typeof OUT_OF_QUOTA | null = null;
    if (harm || (await countAiRepliesToday(env.DB, userId)) < AI_DAILY_PER_USER) {
      const previous = repliedTo ? message.reply_to_message?.text : undefined;
      reply = await generateReply(env.AI, { sender: senderName, prompt, previous }, (tokensIn, tokensOut) => {
        usage = { in: tokensIn, out: tokensOut };
      });
    } else {
      capped = true;
    }
    const outcome = reply === OUT_OF_QUOTA ? 'quota' : usage ? 'ok' : capped ? 'cap' : 'error';
    const spent = (usage ?? { in: 0, out: 0 }) as { in: number; out: number };
    await logAiUsage(env.DB, chatId, userId, username, outcome, spent.in, spent.out).catch((e) => console.error('Failed to log AI usage:', e));
    if (typeof reply === 'string') {
      await api.sendMessage(chatId, reply, undefined, message.message_id);
    } else {
      const canned = await getRandomTextResponse(env.DB, reply === OUT_OF_QUOTA ? 'ai-finita' : 'insulti');
      if (!canned) return;
      const vars = { name: senderName, ora: quotaResetLabel() };
      await api.sendMessage(chatId, templateToV2(canned, vars), 'MarkdownV2', message.message_id);
    }
    await logBotCommand(env.DB, chatId, userId, username, 'keyword', 'ai', null, 'text');
  };

  // Someone talking about hurting themselves gets no triggers, reactions or
  // insults: only the careful answer, and only if they are talking to the bot.
  if (harm) {
    if (direct) await answerWithAi();
    return;
  }

  // Fire-and-forget emoji reaction
  triggerAutoReaction(text, chatId, message.message_id, api).catch(() => {});

  // Slash commands
  if (text.startsWith('/')) {
    const result = await handleSlashCommand(text, chatId, userId, env, api, chatType);
    if (result.handled) {
      await logBotCommand(env.DB, chatId, userId, username, 'slash', result.command!, null, 'text');
    }
    return;
  }

  // Talking to the bot: anything longer than a command goes to the model.
  if (direct && !isCommand(prompt)) return answerWithAi();
  const command = direct ? prompt : text;

  // Text commands
  const textResult = await handleTextCommand(command, chatId, userId, env, api, senderName);
  if (textResult.handled) {
    await logBotCommand(env.DB, chatId, userId, username, 'keyword', textResult.command!, textResult.target ?? null, 'text');
    return;
  }

  // Media commands (audio, foto)
  const mediaResult = await handleMediaCommand(command, chatId, env, api, settings);
  if (mediaResult.handled) {
    await logBotCommand(env.DB, chatId, userId, username, 'keyword', mediaResult.command!, null, mediaResult.responseType!);
    return;
  }

  // Sticker commands
  const stickerResult = await handleStickerCommand(command, chatId, env, api);
  if (stickerResult.handled) {
    await logBotCommand(env.DB, chatId, userId, username, 'keyword', stickerResult.command!, null, 'sticker');
    return;
  }

  // CAPS LOCK auto-trigger: if message is mostly uppercase (10+ chars, 70%+ uppercase letters)
  if (!direct && isCapslock(text)) {
    const capsResponse = await getRandomTextResponse(env.DB, 'capslock');
    if (capsResponse) {
      await api.sendMessage(chatId, templateToV2(capsResponse), 'MarkdownV2');
      await logBotCommand(env.DB, chatId, userId, username, 'keyword', 'capslock', null, 'text');
    }
  }

  if (direct) await answerWithAi();
}
