import { Env } from '../types';
import { TelegramApi } from '../services/telegram';
import { getRandomMedia, updateTelegramFileId } from '../services/db';
import { getMediaAsArrayBuffer } from '../services/storage';

interface CommandResult {
  handled: boolean;
  command?: string;
  responseType?: string;
}

// Audio patterns
const AUDIO_PATTERNS: { pattern: RegExp; slug: string }[] = [
  { pattern: /\bgermano\s*mosconi\b/i, slug: 'germano-mosconi' },
  { pattern: /\bchristian\s*de\s*sica\b/i, slug: 'christian-de-sica' },
  { pattern: /\bhomer\s*simpson\b/i, slug: 'homer-simpson' },
  { pattern: /\b(?:i\s+)?soliti\s*idioti\b/i, slug: 'soliti-idioti' },
  { pattern: /\brichard\s*benson\b/i, slug: 'richard-benson' },
  { pattern: /\beffetti\s*sonori\b/i, slug: 'effetti-sonori' },
];

// Photo patterns
const PHOTO_PATTERNS: { pattern: RegExp; slug: string }[] = [
  { pattern: /\bfica\b/i, slug: 'fica' },
  { pattern: /\bculo\b/i, slug: 'culo' },
  { pattern: /\btette\b/i, slug: 'tette' },
  { pattern: /\bdegrado\b/i, slug: 'degrado' },
  { pattern: /\b(?:cibo|cucina)\b/i, slug: 'cibo-criminale' },
  { pattern: /\b(?:animal[ei]|gatt[oi]|piccion[ei])\b/i, slug: 'animali-stronzi' },
  { pattern: /\b(?:diavol[oi]|demonio|demoni|satana)\b/i, slug: 'demoni' },
  { pattern: /\b(?:postumi|sbornia|hangover)\b/i, slug: 'postumi' },
  { pattern: /\b(?:ufficio|riunione)\b/i, slug: 'ufficio' },
  { pattern: /\bcessi\b/i, slug: 'cessi' },
  { pattern: /\b(?:ferie|vacanz[ae])\b/i, slug: 'ferie' },
  { pattern: /\b(?:vomito|vomitare|sboccare)\b/i, slug: 'vomito' },
  { pattern: /\b(?:piedi|piedoni)\b/i, slug: 'piedi-di-merda' },
  { pattern: /\b(?:frigo|frigorifero|avanzi)\b/i, slug: 'frigo' },
  { pattern: /\binferno\b/i, slug: 'inferno' },
  { pattern: /\bsantin[oi]\b/i, slug: 'santi' },
  { pattern: /\b(?:lapide|scheletr[oi]|funerale)\b/i, slug: 'morte-scema' },
  { pattern: /\bdiscoteca\b/i, slug: 'mostri-disco' },
  { pattern: /\bnonn[ae]\b/i, slug: 'nonne' },
];

export const matchesMedia = (text: string): boolean => [...AUDIO_PATTERNS, ...PHOTO_PATTERNS].some(({ pattern }) => pattern.test(text));

export async function handleMediaCommand(
  text: string,
  chatId: string,
  env: Env,
  api: TelegramApi,
  enabled: { photos: boolean; audio: boolean }
): Promise<CommandResult> {
  // Check audio patterns
  for (const { pattern, slug } of AUDIO_PATTERNS) {
    if (!enabled.audio || !pattern.test(text)) continue;

    const media = await getRandomMedia(env.DB, slug);
    if (!media) {
      await api.sendMessage(chatId, `Nessun audio disponibile per "${slug}". Aggiungili dal backoffice! 🔇`);
      return { handled: true, command: slug, responseType: 'audio' };
    }

    // Use cached telegram_file_id if available
    if (media.telegram_file_id) {
      await api.sendAudio(chatId, media.telegram_file_id, media.file_name, media.caption ?? undefined);
      return { handled: true, command: slug, responseType: 'audio' };
    }

    // Otherwise, fetch from R2 and send
    const buffer = await getMediaAsArrayBuffer(env.MEDIA_BUCKET, media.r2_key);
    if (!buffer) {
      await api.sendMessage(chatId, 'File non trovato su R2! 😱');
      return { handled: true, command: slug, responseType: 'audio' };
    }

    const blob = new Blob([buffer], { type: media.mime_type || 'audio/mpeg' });
    const result = await api.sendAudio(chatId, blob, media.file_name, media.caption ?? undefined);

    // Cache the telegram file_id for future use
    const audioResult = result.result as { audio?: { file_id?: string } } | undefined;
    if (audioResult?.audio?.file_id) {
      await updateTelegramFileId(env.DB, media.id, audioResult.audio.file_id);
    }

    return { handled: true, command: slug, responseType: 'audio' };
  }

  // Check photo patterns
  for (const { pattern, slug } of PHOTO_PATTERNS) {
    if (!enabled.photos || !pattern.test(text)) continue;

    const media = await getRandomMedia(env.DB, slug);
    // Nothing approved yet: let the word pass as ordinary chat.
    if (!media) continue;

    // Use cached telegram_file_id if available
    if (media.telegram_file_id) {
      await api.sendPhoto(chatId, media.telegram_file_id, media.caption ?? undefined);
      return { handled: true, command: slug, responseType: 'photo' };
    }

    // Otherwise, fetch from R2 and send
    const buffer = await getMediaAsArrayBuffer(env.MEDIA_BUCKET, media.r2_key);
    if (!buffer) {
      await api.sendMessage(chatId, 'File non trovato su R2! 😱');
      return { handled: true, command: slug, responseType: 'photo' };
    }

    const blob = new Blob([buffer], { type: media.mime_type || 'image/jpeg' });
    const result = await api.sendPhoto(chatId, blob, media.caption ?? undefined);

    // Cache the telegram file_id
    const photoResult = result.result as { photo?: Array<{ file_id: string }> } | undefined;
    if (photoResult?.photo) {
      const largestPhoto = photoResult.photo[photoResult.photo.length - 1];
      if (largestPhoto?.file_id) {
        await updateTelegramFileId(env.DB, media.id, largestPhoto.file_id);
      }
    }

    return { handled: true, command: slug, responseType: 'photo' };
  }

  return { handled: false };
}
