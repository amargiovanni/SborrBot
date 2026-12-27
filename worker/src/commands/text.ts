import { Env } from '../types';
import { TelegramApi } from '../services/telegram';
import { getRandomTextResponse, getMultipleRandomTextResponses, getRandomGroupUser, getTwoRandomGroupUsers } from '../services/db';
import { fetchWeather, buildWeatherMessage } from '../services/weather';
import { mdv2, mdv2raw, templateToV2 } from '../utils/markdown';
import {
  JUVE_PATTERN, LAMENTI_PATTERN, BESTEMMIA_PATTERN, NAPOLI_PATTERN,
  ROMA_PATTERN, LAZIO_PATTERN, MILAN_PATTERN, EX_PATTERN, TERAPIA_PATTERN,
  INTER_PATTERN, LUNEDI_PATTERN, VENERDI_PATTERN, LAVORO_PATTERN, SOLDI_PATTERN, ALCOL_PATTERN, CALCETTO_PATTERN, SESSO_PATTERN, CESSO_PATTERN, TRAFFICO_PATTERN, VEGANI_PATTERN, FANTACALCIO_PATTERN,
} from '../patterns';

interface CommandResult {
  handled: boolean;
  command?: string;
  target?: string;
}

// Zodiac signs with emoji
const ZODIAC_SIGNS: Record<string, string> = {
  ariete: '\u2648',
  toro: '\u2649',
  gemelli: '\u264A',
  cancro: '\u264B',
  leone: '\u264C',
  vergine: '\u264D',
  bilancia: '\u264E',
  scorpione: '\u264F',
  sagittario: '\u2650',
  capricorno: '\u2651',
  acquario: '\u2652',
  pesci: '\u2653',
};

const ZODIAC_NAMES = Object.keys(ZODIAC_SIGNS);

// Patterns for text commands
const PATTERNS: { pattern: RegExp; slug: string; hasTarget: boolean; useSenderName?: boolean }[] = [
  // Combo must come BEFORE normal insulta
  { pattern: /^insulta combo\s+(.+)/i, slug: 'combo-insulti', hasTarget: true },
  { pattern: /^insulta\s+(.+)/i, slug: 'insulti', hasTarget: true },
  { pattern: /^minaccia\s+(.+)/i, slug: 'minacce', hasTarget: true },
  { pattern: /^(?:necrologio|elogio funebre)\s+(.+)/i, slug: 'necrologio', hasTarget: true },
  { pattern: /^processo\s+(.+)/i, slug: 'processo', hasTarget: true },
  { pattern: /^(?:cv|curriculum)\s+(.+)/i, slug: 'cv', hasTarget: true },
  { pattern: /^complimento\s+(.+)/i, slug: 'complimento', hasTarget: true },
  { pattern: /^autopsia\s+(.+)/i, slug: 'autopsia', hasTarget: true },
  { pattern: BESTEMMIA_PATTERN, slug: 'bestemmie', hasTarget: false },
  { pattern: /\bcome diceva mio nonno\b/i, slug: 'nonno', hasTarget: false },
  { pattern: /^buongiorno\b/i, slug: 'saluti', hasTarget: false },
  { pattern: /^buonanotte\b/i, slug: 'saluti', hasTarget: false },
  { pattern: /^ciao\b/i, slug: 'saluti', hasTarget: false },
  // Anti-Juve
  { pattern: JUVE_PATTERN, slug: 'anti-juve', hasTarget: false, useSenderName: true },
  // Anti-Roma
  { pattern: ROMA_PATTERN, slug: 'anti-roma', hasTarget: false, useSenderName: true },
  // Anti-Lazio
  { pattern: LAZIO_PATTERN, slug: 'anti-lazio', hasTarget: false, useSenderName: true },
  // Anti-Milan
  { pattern: MILAN_PATTERN, slug: 'anti-milan', hasTarget: false, useSenderName: true },
  // Oroscopo
  { pattern: /^oroscopo\s*(.*)/i, slug: 'oroscopo', hasTarget: false },
  // Frasi celebri
  { pattern: /\b(?:frase celebre|citazione|perla di saggezza)\b/i, slug: 'frasi-celebri', hasTarget: false },
  // Diagnosi medica
  { pattern: /^(?:dottore|diagnosi)\s+(.+)/i, slug: 'diagnosi', hasTarget: true },
  // Chi è
  { pattern: /^(?:chi [eè]|presentami)\s+(.+)/i, slug: 'chi-e', hasTarget: true },
  // Meteo (custom: fetch from OpenWeatherMap)
  { pattern: /^meteo\s+(.+)/i, slug: 'meteo', hasTarget: true },
  // Notizia flash
  { pattern: /\bnotizia\b/i, slug: 'notizie', hasTarget: false },
  // Giudizio
  { pattern: /^giudizio\s+(.+)/i, slug: 'giudizio', hasTarget: true },
  // Tinder
  { pattern: /^tinder\s+(.+)/i, slug: 'tinder', hasTarget: true },
  // Profezia
  { pattern: /\bprofezia\b/i, slug: 'profezia', hasTarget: false, useSenderName: true },
  // Consiglio
  { pattern: /\bconsiglio\b/i, slug: 'consiglio', hasTarget: false },
  // Motivazione
  { pattern: /\b(?:motivazione|motivami)\b/i, slug: 'motivazione', hasTarget: false },
  // Fact check
  { pattern: /\bfact check\b/i, slug: 'fact-check', hasTarget: false },
  // Ricetta
  { pattern: /\bricetta\b/i, slug: 'ricetta', hasTarget: false },
  // Segreto (custom: two random group users)
  { pattern: /\bsegreto\b/i, slug: 'segreto', hasTarget: false },
  // Bollettino (custom: two random group users)
  { pattern: /\bbollettino\b/i, slug: 'bollettino', hasTarget: false },
  // Complotto (custom: two random group users)
  { pattern: /\bcomplotto\b/i, slug: 'complotto', hasTarget: false },
  // Eredità / Testamento (custom: two random group users)
  { pattern: /\b(?:eredit[aà]|testamento)\b/i, slug: 'eredita', hasTarget: false },
  // Grazie (hardcoded)
  { pattern: /\bgrazie\b/i, slug: 'grazie', hasTarget: false },
  // Auguri / buon compleanno
  { pattern: /\b(?:buon compleanno|tanti auguri|auguri)\b/i, slug: 'auguri', hasTarget: false },
  // Ego (auto-trigger on bragging)
  { pattern: /\b(?:sono il migliore|sono la migliore|sono forte|sono bravo|sono brava)\b/i, slug: 'ego', hasTarget: false },
  // Lamenti (auto-trigger)
  {
    pattern: LAMENTI_PATTERN,
    slug: 'lamenti',
    hasTarget: false,
  },
  // Napoletano (auto-trigger su parole napoletane)
  {
    pattern: NAPOLI_PATTERN,
    slug: 'napoletano',
    hasTarget: false,
  },
  // Palestra / Dieta / Fit (auto-trigger)
  {
    pattern: /\b(?:palestra|dieta|fitness|addominali|squat|crossfit|workout|proteine|creatina|allenamento|bodybuilding|pesi|cardio|personal trainer)\b/i,
    slug: 'palestra',
    hasTarget: false,
  },
  // Televendita
  { pattern: /^televendita\s+(.+)/i, slug: 'televendita', hasTarget: true },
  // Asta
  { pattern: /^asta\s+(.+)/i, slug: 'asta', hasTarget: true },
  // Esorcismo
  { pattern: /^esorcismo\s+(.+)/i, slug: 'esorcismo', hasTarget: true },
  // Intercettazione (custom: two random group users)
  { pattern: /\bintercettazione\b/i, slug: 'intercettazione', hasTarget: false },
  // Ex (auto-trigger)
  {
    pattern: EX_PATTERN,
    slug: 'ex',
    hasTarget: false,
    useSenderName: true,
  },
  // Terapia / Psicologo (auto-trigger)
  {
    pattern: TERAPIA_PATTERN,
    slug: 'terapia',
    hasTarget: false,
    useSenderName: true,
  },
  // Parole di tutti i giorni (auto-trigger). Restano in fondo: i comandi vincono.
  { pattern: INTER_PATTERN, slug: 'anti-inter', hasTarget: false, useSenderName: true },
  { pattern: LUNEDI_PATTERN, slug: 'lunedi', hasTarget: false, useSenderName: true },
  { pattern: VENERDI_PATTERN, slug: 'venerdi', hasTarget: false, useSenderName: true },
  { pattern: LAVORO_PATTERN, slug: 'lavoro', hasTarget: false, useSenderName: true },
  { pattern: SOLDI_PATTERN, slug: 'soldi', hasTarget: false, useSenderName: true },
  { pattern: ALCOL_PATTERN, slug: 'alcol', hasTarget: false, useSenderName: true },
  { pattern: CALCETTO_PATTERN, slug: 'calcetto', hasTarget: false, useSenderName: true },
  { pattern: SESSO_PATTERN, slug: 'sesso', hasTarget: false, useSenderName: true },
  { pattern: CESSO_PATTERN, slug: 'cesso', hasTarget: false, useSenderName: true },
  { pattern: TRAFFICO_PATTERN, slug: 'traffico', hasTarget: false, useSenderName: true },
  { pattern: VEGANI_PATTERN, slug: 'vegani', hasTarget: false, useSenderName: true },
  { pattern: FANTACALCIO_PATTERN, slug: 'fantacalcio', hasTarget: false, useSenderName: true },
];

async function handleOroscopo(text: string, chatId: string, env: Env, api: TelegramApi): Promise<CommandResult> {
  const match = text.match(/^oroscopo\s*(.*)/i);
  if (!match) return { handled: false };

  const input = match[1]?.trim().toLowerCase() || '';
  let signName: string;

  if (input && Object.hasOwn(ZODIAC_SIGNS, input)) {
    signName = input;
  } else if (input) {
    const found = ZODIAC_NAMES.find(s => s.startsWith(input));
    if (found) {
      signName = found;
    } else {
      await api.sendMessage(chatId, `Non conosco il segno "${input}"! Prova con: ${ZODIAC_NAMES.join(', ')}`);
      return { handled: true, command: 'oroscopo' };
    }
  } else {
    signName = ZODIAC_NAMES[Math.floor(Math.random() * ZODIAC_NAMES.length)];
  }

  const emoji = ZODIAC_SIGNS[signName];
  const response = await getRandomTextResponse(env.DB, 'oroscopo');
  if (!response) {
    await api.sendMessage(chatId, 'Le stelle sono in pausa... aggiungi contenuti dal backoffice!');
    return { handled: true, command: 'oroscopo' };
  }

  const displayName = signName.charAt(0).toUpperCase() + signName.slice(1);
  await api.sendMessage(chatId, mdv2`\u{1F52E} *Oroscopo di oggi \u2014 ${displayName}* ${emoji}\n\n${mdv2raw(templateToV2(response))}`, 'MarkdownV2');
  return { handled: true, command: 'oroscopo' };
}

async function handleComboInsulti(target: string, chatId: string, env: Env, api: TelegramApi): Promise<CommandResult> {
  const insults = await getMultipleRandomTextResponses(env.DB, 'insulti', 3);
  if (insults.length === 0) {
    await api.sendMessage(chatId, 'Non ho insulti in magazzino... aggiungi contenuti dal backoffice!');
    return { handled: true, command: 'combo-insulti', target };
  }

  const emojis = ['\u0031\uFE0F\u20E3', '\u0032\uFE0F\u20E3', '\u0033\uFE0F\u20E3'];
  const formatted = insults.map((insult, i) => `${emojis[i]} ${templateToV2(insult, { name: target })}`);

  await api.sendMessage(chatId, mdv2`\u{1F480} *COMBO INSULTI per ${target}:*\n\n${mdv2raw(formatted.join('\n\n'))}\n\n\u2620\uFE0F *FATALITY\\!*`, 'MarkdownV2');
  return { handled: true, command: 'combo-insulti', target };
}

async function handleFrasiCelebri(chatId: string, env: Env, api: TelegramApi): Promise<CommandResult> {
  const response = await getRandomTextResponse(env.DB, 'frasi-celebri');
  if (!response) {
    await api.sendMessage(chatId, 'Non ho citazioni... aggiungi contenuti dal backoffice!');
    return { handled: true, command: 'frasi-celebri' };
  }
  await api.sendMessage(chatId, mdv2`\u{1F4DC} *Perla di Saggezza*\n\n${mdv2raw(templateToV2(response))}`, 'MarkdownV2');
  return { handled: true, command: 'frasi-celebri' };
}

async function handleNotizia(chatId: string, userId: string, senderName: string, env: Env, api: TelegramApi): Promise<CommandResult> {
  const randomUser = await getRandomGroupUser(env.DB, chatId, userId);
  const targetName = randomUser ?? senderName;

  const response = await getRandomTextResponse(env.DB, 'notizie');
  if (!response) {
    await api.sendMessage(chatId, 'Non ho notizie... aggiungi contenuti dal backoffice!');
    return { handled: true, command: 'notizie' };
  }

  const finalText = mdv2raw(templateToV2(response, { name: targetName }));
  await api.sendMessage(chatId, mdv2`\u{1F4F0} *NOTIZIA FLASH*\n\n${finalText}`, 'MarkdownV2');
  return { handled: true, command: 'notizie', target: targetName };
}

async function handleSegreto(chatId: string, env: Env, api: TelegramApi): Promise<CommandResult> {
  const [name1, name2] = await getTwoRandomGroupUsers(env.DB, chatId);
  const response = await getRandomTextResponse(env.DB, 'segreto');

  if (!response) {
    await api.sendMessage(chatId, 'Non ho segreti da rivelare... per ora.');
    return { handled: true, command: 'segreto' };
  }

  const finalText = mdv2raw(templateToV2(response, { name1, name2 }));
  await api.sendMessage(chatId, mdv2`\uD83E\uDD2B *SEGRETO RIVELATO*\n\n${finalText}`, 'MarkdownV2');
  return { handled: true, command: 'segreto' };
}

async function handleBollettino(chatId: string, env: Env, api: TelegramApi): Promise<CommandResult> {
  const [name1, name2] = await getTwoRandomGroupUsers(env.DB, chatId);
  const response = await getRandomTextResponse(env.DB, 'bollettino');

  if (!response) {
    await api.sendMessage(chatId, 'Non ho bollettini da comunicare... per ora.');
    return { handled: true, command: 'bollettino' };
  }

  const finalText = mdv2raw(templateToV2(response, { name1, name2 }));
  await api.sendMessage(chatId, finalText.text, 'MarkdownV2');
  return { handled: true, command: 'bollettino' };
}

async function handleComplotto(chatId: string, env: Env, api: TelegramApi): Promise<CommandResult> {
  const [name1, name2] = await getTwoRandomGroupUsers(env.DB, chatId);
  const response = await getRandomTextResponse(env.DB, 'complotto');

  if (!response) {
    await api.sendMessage(chatId, 'Non ho complotti da rivelare... per ora.');
    return { handled: true, command: 'complotto' };
  }

  const finalText = mdv2raw(templateToV2(response, { name1, name2 }));
  await api.sendMessage(chatId, mdv2`\uD83D\uDD75\uFE0F *COMPLOTTO RIVELATO*\n\n${finalText}`, 'MarkdownV2');
  return { handled: true, command: 'complotto' };
}

async function handleEredita(chatId: string, env: Env, api: TelegramApi): Promise<CommandResult> {
  const [name1, name2] = await getTwoRandomGroupUsers(env.DB, chatId);
  const response = await getRandomTextResponse(env.DB, 'eredita');

  if (!response) {
    await api.sendMessage(chatId, 'Non ci sono testamenti da leggere... ancora.');
    return { handled: true, command: 'eredita' };
  }

  const finalText = mdv2raw(templateToV2(response, { name1, name2 }));
  await api.sendMessage(chatId, mdv2`\uD83D\uDCDC *TESTAMENTO APERTO*\n\n${finalText}`, 'MarkdownV2');
  return { handled: true, command: 'eredita' };
}

async function handleIntercettazione(chatId: string, env: Env, api: TelegramApi): Promise<CommandResult> {
  const [name1, name2] = await getTwoRandomGroupUsers(env.DB, chatId);
  const response = await getRandomTextResponse(env.DB, 'intercettazione');

  if (!response) {
    await api.sendMessage(chatId, 'Non ho intercettazioni disponibili... le cimici sono scariche.');
    return { handled: true, command: 'intercettazione' };
  }

  const finalText = mdv2raw(templateToV2(response, { name1, name2 }));
  await api.sendMessage(chatId, finalText.text, 'MarkdownV2');
  return { handled: true, command: 'intercettazione' };
}

async function handleFactCheck(chatId: string, env: Env, api: TelegramApi): Promise<CommandResult> {
  const response = await getRandomTextResponse(env.DB, 'fact-check');
  if (!response) {
    await api.sendMessage(chatId, 'Non ho fact check disponibili... aggiungi contenuti dal backoffice!');
    return { handled: true, command: 'fact-check' };
  }
  await api.sendMessage(chatId, mdv2`\u2705 *FACT CHECK*\n\n${mdv2raw(templateToV2(response))}`, 'MarkdownV2');
  return { handled: true, command: 'fact-check' };
}

async function handleRicetta(chatId: string, env: Env, api: TelegramApi): Promise<CommandResult> {
  const response = await getRandomTextResponse(env.DB, 'ricetta');
  if (!response) {
    await api.sendMessage(chatId, 'Non ho ricette disponibili... aggiungi contenuti dal backoffice!');
    return { handled: true, command: 'ricetta' };
  }
  await api.sendMessage(chatId, mdv2`\uD83C\uDF7D\uFE0F *RICETTA DELLO CHEF*\n\n${mdv2raw(templateToV2(response))}`, 'MarkdownV2');
  return { handled: true, command: 'ricetta' };
}

async function handleMeteo(city: string, chatId: string, env: Env, api: TelegramApi): Promise<CommandResult> {
  try {
    const weather = await fetchWeather(env.OPENWEATHERMAP_API_KEY, city);
    const message = buildWeatherMessage(weather);
    await api.sendMessage(chatId, mdv2`\u2600\uFE0F\uD83C\uDF27\uFE0F *METEO ${weather.cityName.toUpperCase()}*\n\n${message}`, 'MarkdownV2');
    return { handled: true, command: 'meteo', target: weather.cityName };
  } catch (error: any) {
    if (error.message === 'CITY_NOT_FOUND') {
      await api.sendMessage(chatId, `"${city}"?! Ma dove cazzo sta? Manco Google Maps la trova, scrivi una citt\u00E0 vera, coglione.`);
    } else {
      await api.sendMessage(chatId, 'Il meteo \u00E8 in sciopero, tipo te quando devi lavorare. Riprova dopo, stronzo.');
    }
    return { handled: true, command: 'meteo', target: city };
  }
}

async function handleAutopsia(target: string, chatId: string, env: Env, api: TelegramApi): Promise<CommandResult> {
  const response = await getRandomTextResponse(env.DB, 'autopsia');
  if (!response) {
    await api.sendMessage(chatId, 'Non ho referti disponibili... aggiungi contenuti dal backoffice!');
    return { handled: true, command: 'autopsia', target };
  }
  const finalText = mdv2raw(templateToV2(response, { name: target }));
  await api.sendMessage(chatId, mdv2`\uD83D\uDD2C *REFERTO AUTOPTICO*\n\n${finalText}`, 'MarkdownV2');
  return { handled: true, command: 'autopsia', target };
}

export const matchesText = (text: string): boolean => PATTERNS.some(({ pattern }) => pattern.test(text));

export async function handleTextCommand(
  text: string,
  chatId: string,
  userId: string,
  env: Env,
  api: TelegramApi,
  senderName?: string
): Promise<CommandResult> {
  for (const { pattern, slug, hasTarget, useSenderName } of PATTERNS) {
    const match = text.match(pattern);
    if (!match) continue;

    // Custom handlers
    if (slug === 'oroscopo') return handleOroscopo(text, chatId, env, api);
    if (slug === 'combo-insulti') {
      const target = match[1]?.trim();
      if (!target) continue;
      return handleComboInsulti(target, chatId, env, api);
    }
    if (slug === 'frasi-celebri') return handleFrasiCelebri(chatId, env, api);
    if (slug === 'notizie') return handleNotizia(chatId, userId, senderName ?? 'Tizio', env, api);
    if (slug === 'meteo') {
      const city = match[1]?.trim();
      if (!city) continue;
      return handleMeteo(city, chatId, env, api);
    }
    if (slug === 'segreto') return handleSegreto(chatId, env, api);
    if (slug === 'bollettino') return handleBollettino(chatId, env, api);
    if (slug === 'complotto') return handleComplotto(chatId, env, api);
    if (slug === 'eredita') return handleEredita(chatId, env, api);
    if (slug === 'intercettazione') return handleIntercettazione(chatId, env, api);
    if (slug === 'fact-check') return handleFactCheck(chatId, env, api);
    if (slug === 'ricetta') return handleRicetta(chatId, env, api);
    if (slug === 'autopsia') {
      const target = match[1]?.trim();
      if (!target) continue;
      return handleAutopsia(target, chatId, env, api);
    }
    if (slug === 'grazie') {
      await api.sendMessage(chatId, 'Grazie al cazzo. Scemo dimmerda.');
      return { handled: true, command: 'grazie' };
    }

    // Standard handler
    const target = hasTarget ? match[1]?.trim() : undefined;
    const response = await getRandomTextResponse(env.DB, slug);

    if (!response) {
      await api.sendMessage(chatId, 'Non ho niente da dire... aggiungi contenuti dal backoffice! \u{1F937}');
      return { handled: true, command: slug, target };
    }

    const name = target ?? (useSenderName ? senderName : undefined);
    await api.sendMessage(chatId, templateToV2(response, name ? { name } : {}), 'MarkdownV2');
    return { handled: true, command: slug, target };
  }

  return { handled: false };
}
