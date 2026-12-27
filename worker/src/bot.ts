import { Env } from './types';
import { TelegramApi } from './services/telegram';
import { checkGroup } from './middleware/group-check';
import { logBotCommand } from './middleware/logger';
import { handleSlashCommand } from './commands/slash';
import { handleTextCommand, matchesText } from './commands/text';
import { handleMediaCommand, matchesMedia } from './commands/media';
import { handleStickerCommand, matchesSticker } from './commands/sticker';
import { handleControlCommand } from './commands/control';
import { getRandomTextResponse, getBotSettings, countRecentCommands, countAiRepliesToday, warnedRecently } from './services/db';
import { JUVE_PATTERN, LAMENTI_PATTERN, BESTEMMIA_PATTERN, NAPOLI_PATTERN, CALCIO_PATTERN, EX_PATTERN, TERAPIA_PATTERN, isCapslock } from './patterns';
import { templateToV2 } from './utils/markdown';
import { claimChime, getGroupAi, logAiUsage, saveGroupMessage, AiKind } from './services/group-ai';
import { sendNewscast } from './services/newscast';

// Odds of butting in on an eligible message (the group cooldown applies too).
const CHIME_ODDS_TEXT = 1 / 15;
const CHIME_ODDS_VOICE = 1 / 5;
const VOICE_MAX_SECONDS = 180;
const NEWSCAST_REQUEST = /^(?:fammi (?:il|un) )?(?:tg|telegiornale)(?: del gruppo)?[\s!?.]*$|\btg del gruppo\b/i;
import { addressed, generateReply, isCommand, isSelfHarm, quotaResetLabel, AI_DAILY_PER_USER, OUT_OF_QUOTA, transcribe, Usage } from './services/ai';

interface TelegramUpdate {
  update_id: number;
  message?: TelegramMessage;
  inline_query?: any;
}

interface Voice {
  file_id: string;
  duration: number;
}

interface TelegramMessage {
  message_id: number;
  from?: { id: number; username?: string; first_name?: string };
  chat: { id: number; type: string; title?: string };
  text?: string;
  voice?: Voice;
  reply_to_message?: { text?: string; voice?: Voice; from?: { username?: string; first_name?: string } };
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
  if (!message?.text && !message?.voice) return;

  const chatId = String(message.chat.id);
  const userId = String(message.from?.id ?? 0);
  const username = message.from?.username ?? null;
  const text = message.text?.trim() ?? '';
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
  if (settings.perMinute > 0 && !text.startsWith('/') && (await countRecentCommands(env.DB, userId)) >= settings.perMinute) {
    // Over the limit: tell them off once a minute, and only when they were
    // actually asking for something, so ordinary chat is left alone.
    const asked =
      addressed(text, chatType, message.reply_to_message?.from?.username).direct ||
      matchesText(text) || matchesMedia(text) || matchesSticker(text);
    if (!asked || (await warnedRecently(env.DB, userId))) return;
    const phrase = await getRandomTextResponse(env.DB, 'rate-limit');
    if (!phrase) return;
    const name = message.from?.first_name ?? message.from?.username ?? 'Tizio';
    const vars = { name, limite: String(settings.perMinute) };
    await api.sendMessage(chatId, templateToV2(phrase, vars), 'MarkdownV2', message.message_id);
    await logBotCommand(env.DB, chatId, userId, username, 'keyword', 'ratelimit', null, 'text');
    return;
  }

  const senderName = message.from?.first_name ?? message.from?.username ?? 'Tizio';
  const repliedTo = message.reply_to_message?.from?.username;
  const { direct, prompt } = addressed(text, chatType, repliedTo);
  const harm = !text.startsWith('/') && isSelfHarm(text);

  // One measured AI answer. Aimed at the bot, canned phrases cover a spent
  // allowance, errors and the per-user cap; uninvited, it stays quiet instead.
  async function speak(said: string, speaker: string, kind: AiKind, previous?: string, spent?: Usage) {
    let usage: Usage | null = null;
    let reply: string | typeof OUT_OF_QUOTA | null = null;
    let capped = false;
    if (harm || (await countAiRepliesToday(env.DB, userId)) < AI_DAILY_PER_USER) {
      const mode = kind === 'voice' ? 'voice' : kind === 'chime' ? 'chime' : 'reply';
      reply = await generateReply(env.AI!, { sender: speaker, prompt: said, previous, mode }, (u) => { usage = u; });
    } else {
      capped = true;
    }
    const measured = usage as Usage | null;
    const outcome = reply === OUT_OF_QUOTA ? 'quota' : measured ? 'ok' : capped ? 'cap' : 'error';
    await logAiUsage(env.DB, {
      chatId, userId, username, kind, outcome,
      tokensIn: measured?.tokensIn ?? 0,
      tokensOut: measured?.tokensOut ?? 0,
      neurons: (measured?.neurons ?? 0) + (spent?.neurons ?? 0),
    });
    if (typeof reply === 'string') {
      await api.sendMessage(chatId, reply, undefined, message!.message_id);
    } else if (kind !== 'chime') {
      await sendCanned(reply === OUT_OF_QUOTA);
    } else {
      return;
    }
    await logBotCommand(env.DB, chatId, userId, username, 'keyword', 'ai', null, 'text');
  }

  async function sendCanned(outOfQuota: boolean) {
    const canned = await getRandomTextResponse(env.DB, outOfQuota ? 'ai-finita' : 'insulti');
    if (!canned) return;
    const vars = { name: senderName, ora: quotaResetLabel() };
    await api.sendMessage(chatId, templateToV2(canned, vars), 'MarkdownV2', message!.message_id);
  }

  async function aiAllowed(): Promise<boolean> {
    return Boolean(settings.ai && env.AI && (await getGroupAi(env.DB, chatId)).ai);
  }

  async function answerWithAi() {
    if (!(await aiAllowed())) return;
    const previous = repliedTo ? message!.reply_to_message?.text : undefined;
    await speak(prompt, senderName, 'reply', previous);
  }

  async function judgeVoice(voice: Voice, speaker: string, kind: 'voice' | 'chime') {
    if (!(await aiAllowed())) return;
    if (voice.duration > VOICE_MAX_SECONDS) {
      if (kind === 'voice') await api.sendMessage(chatId, 'Tre minuti di vocale?! Ma fatti un podcast, porcoddio. Non lo ascolto.');
      return;
    }
    if ((await countAiRepliesToday(env.DB, userId)) >= AI_DAILY_PER_USER) return;
    const audio = await api.downloadFile(voice.file_id);
    if (!audio) return;
    let heard: Usage | undefined;
    const said = await transcribe(env.AI!, audio, (u) => { heard = u; });
    if (typeof said !== 'string') {
      await logAiUsage(env.DB, { chatId, userId, username, kind, outcome: said === OUT_OF_QUOTA ? 'quota' : 'error', tokensIn: 0, tokensOut: 0, neurons: 0 });
      if (kind === 'voice') await sendCanned(said === OUT_OF_QUOTA);
      return;
    }
    // Nobody gets put on trial for saying they want to hurt themselves.
    if (isSelfHarm(said) && kind === 'chime') return;
    await speak(said, speaker, kind, undefined, heard);
  }

  // Someone talking about hurting themselves gets no triggers, reactions or
  // insults: only the careful answer, and only if they are talking to the bot.
  if (harm) {
    if (direct) await answerWithAi();
    return;
  }

  // Voice notes: judged when asked (private chat or reply to the bot), and now
  // and then uninvited where the group allows it.
  if (message.voice) {
    if (direct) return judgeVoice(message.voice, senderName, 'voice');
    if (Math.random() < CHIME_ODDS_VOICE && (await claimChime(env.DB, chatId, settings.chimeHours))) {
      return judgeVoice(message.voice, senderName, 'chime');
    }
    return;
  }
  const repliedVoice = message.reply_to_message?.voice;
  if (direct && repliedVoice && !text.startsWith('/')) {
    return judgeVoice(repliedVoice, message.reply_to_message?.from?.first_name ?? 'Tizio', 'voice');
  }

  // Only groups with the newscast on keep what was said, for 24 hours.
  const groupAi = chatType === 'private' ? null : await getGroupAi(env.DB, chatId);
  if (groupAi?.tg && groupAi.ai && !direct && !text.startsWith('/')) {
    await saveGroupMessage(env.DB, chatId, userId, senderName, text);
  }
  if (groupAi && (direct || /\btg del gruppo\b/i.test(text)) && NEWSCAST_REQUEST.test(prompt)) {
    if (!settings.ai || !groupAi.ai) return;
    if (!groupAi.tg) {
      await api.sendMessage(chatId, 'Il TG è spento, teste di cazzo. Accendetelo con /tg on.');
    } else {
      await sendNewscast(env, api, chatId, { userId, username }, true);
    }
    return logBotCommand(env.DB, chatId, userId, username, 'keyword', 'tg', null, 'text');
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

  // Nothing matched and nobody asked: maybe butt in.
  if (
    !direct && groupAi?.chatter && text.split(/\s+/).length >= 4 &&
    Math.random() < CHIME_ODDS_TEXT && (await aiAllowed()) && (await claimChime(env.DB, chatId, settings.chimeHours))
  ) {
    await speak(text, senderName, 'chime');
  }
}
