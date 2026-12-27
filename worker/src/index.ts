import { Env } from './types';
import { TelegramApi } from './services/telegram';
import { handleUpdate } from './bot';
import { processNewscasts } from './services/newscast';
import { processImageSuggestions } from './services/images';
import { checkReachability, isGone, markGone } from './services/reachability';
import { purgeGroupMessages } from './services/group-ai';
import { purgeOldLogs, getDueScheduledMessages, claimScheduledMessage, enqueueBroadcast, takeDeliveries } from './services/db';

const LOG_RETENTION_DAYS = 90;
// Workers Free allows 50 subrequests per invocation; Telegram about 30 msg/s.
export const BROADCAST_PER_RUN = 25;

export async function processScheduledMessages(env: Env, now = new Date()): Promise<number> {
  for (const msg of await getDueScheduledMessages(env.DB, now)) {
    // Claim atomically before queueing: overlapping cron isolates can both read
    // the same due list, so the UPDATE itself decides who owns the send.
    if (await claimScheduledMessage(env.DB, msg.id, msg.schedule_type === 'once', now)) {
      await enqueueBroadcast(env.DB, msg.message_text, msg.target_group_id);
    }
  }

  const api = new TelegramApi(env.BOT_TOKEN);
  const deliveries = await takeDeliveries(env.DB, BROADCAST_PER_RUN);
  const results = await Promise.allSettled(deliveries.map((d) => api.sendMessage(d.chat_id, d.message_text)));
  let sent = 0;
  for (const [i, r] of results.entries()) {
    if (r.status === 'fulfilled' && r.value.ok) {
      sent++;
      continue;
    }
    console.error('Scheduled delivery failed:', r.status === 'rejected' ? r.reason : r.value.description);
    if (r.status === 'fulfilled' && isGone(r.value.description)) await markGone(env.DB, deliveries[i].chat_id);
  }
  return sent;
}

// Compares SHA-256 digests so neither content nor length leaks through timing.
// A missing secret never matches.
async function matchesSecret(given: string | null, expected: string | undefined): Promise<boolean> {
  if (!given || !expected) return false;
  const digest = (s: string) => crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return crypto.subtle.timingSafeEqual(await digest(given), await digest(expected));
}

export default {
  async scheduled(event: ScheduledEvent, env: Env, ctx: ExecutionContext): Promise<void> {
    // Purge old logs (daily at 03:00) — never broadcasts.
    if (event.cron === '0 3 * * *') {
      const deleted = await purgeOldLogs(env.DB, LOG_RETENTION_DAYS);
      console.log(`Cron: purged ${deleted} logs older than ${LOG_RETENTION_DAYS} days`);
      return;
    }

    await purgeGroupMessages(env.DB);
    await processNewscasts(env);
    await processImageSuggestions(env);

    await checkReachability(env).catch((e) => console.error('Reachability sweep failed:', e));

    // Process scheduled messages (every minute)
    const sent = await processScheduledMessages(env);
    if (sent > 0) {
      console.log(`Cron: sent ${sent} scheduled messages`);
    }
  },

  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // Health check
    if (url.pathname === '/' && request.method === 'GET') {
      return new Response('SborrBot is running! 🤖');
    }

    // Register webhook
    if (url.pathname === '/register' && request.method === 'GET') {
      if (!(await matchesSecret(request.headers.get('Authorization'), env.BOT_SECRET && `Bearer ${env.BOT_SECRET}`))) {
        return new Response('Unauthorized', { status: 403 });
      }
      const api = new TelegramApi(env.BOT_TOKEN);
      const webhookUrl = `${url.origin}/webhook`;
      const result = await api.setWebhook(webhookUrl, env.BOT_SECRET);
      return Response.json(result);
    }

    // Unregister webhook
    if (url.pathname === '/unregister' && request.method === 'GET') {
      if (!(await matchesSecret(request.headers.get('Authorization'), env.BOT_SECRET && `Bearer ${env.BOT_SECRET}`))) {
        return new Response('Unauthorized', { status: 403 });
      }
      const api = new TelegramApi(env.BOT_TOKEN);
      const result = await api.deleteWebhook();
      return Response.json(result);
    }

    // Telegram webhook
    if (url.pathname === '/webhook' && request.method === 'POST') {
      // Validate secret token
      const secretHeader = request.headers.get('X-Telegram-Bot-Api-Secret-Token');
      if (!(await matchesSecret(secretHeader, env.BOT_SECRET))) {
        return new Response('Unauthorized', { status: 403 });
      }

      try {
        const update = await request.json() as any;
        await handleUpdate(update, env);
      } catch (e) {
        console.error('Error handling update:', e);
      }

      // Always return 200 to Telegram
      return new Response('OK');
    }

    return new Response('Not Found', { status: 404 });
  },
};
