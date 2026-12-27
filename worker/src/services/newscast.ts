import { Env } from '../types';
import { TelegramApi } from './telegram';
import { generateNewscast, OUT_OF_QUOTA, Usage } from './ai';
import { claimNewscasts, logAiUsage, newscastLines, newscastRecently } from './group-ai';
import { getBotSettings } from './db';
import { romeTime } from '../utils/time';

// The evening edition goes out from the time set in the panel, only to chats
// that said enough to make news.
export const TG_MIN_MESSAGES = 15;
// Few per cron run: every edition is a model call plus a Telegram call.
const TG_PER_RUN = 3;

export async function sendNewscast(
  env: Env,
  api: TelegramApi,
  chatId: string,
  requester: { userId: string; username: string | null } = { userId: '0', username: null },
  onDemand = false
): Promise<void> {
  if (!env.AI) return;
  if (onDemand && (await newscastRecently(env.DB, chatId))) {
    await api.sendMessage(chatId, 'L\'ho appena fatto il TG, porcoddio. Aspetta mezz\'ora.');
    return;
  }
  const lines = await newscastLines(env.DB, chatId);
  if (lines.length < 3) {
    if (onDemand) await api.sendMessage(chatId, 'TG annullato: non avete detto un cazzo. Parlate, poi vi massacro.');
    return;
  }
  let usage: Usage = { tokensIn: 0, tokensOut: 0, neurons: 0 };
  const text = await generateNewscast(env.AI, lines, (u) => { usage = u; });
  const ok = typeof text === 'string';
  await logAiUsage(env.DB, { chatId, ...requester, kind: 'tg', outcome: ok ? 'ok' : text === OUT_OF_QUOTA ? 'quota' : 'error', ...usage });
  if (ok) await api.sendMessage(chatId, `📺 TG SBORRBOT\n\n${text}`);
  else if (onDemand) await api.sendMessage(chatId, 'Il TG salta: il conduttore è ubriaco. Riprovate più tardi.');
}

export async function processNewscasts(env: Env, now = new Date()): Promise<void> {
  const { date, time } = romeTime(now);
  if (!env.AI) return;
  const settings = await getBotSettings(env.DB);
  if (!settings.ai || time < settings.tgTime) return;
  const api = new TelegramApi(env.BOT_TOKEN);
  for (const chatId of await claimNewscasts(env.DB, date, TG_MIN_MESSAGES, TG_PER_RUN)) {
    await sendNewscast(env, api, chatId).catch((e) => console.error('Newscast failed:', e));
  }
}
