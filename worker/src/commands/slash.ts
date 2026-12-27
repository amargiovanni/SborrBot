import { Env } from '../types';
import { TelegramApi } from '../services/telegram';
import { getCategoryList, getUserStats, deleteUserData, getBotSettings } from '../services/db';
import { getGroupAi, setGroupSwitch } from '../services/group-ai';
import { sendNewscast } from '../services/newscast';
import { escapeMarkdownV2Code, mdv2, mdv2raw } from '../utils/markdown';

interface CommandResult {
  handled: boolean;
  command?: string;
}

// Static message text below is authored directly in MarkdownV2: every literal
// . ! - ( ) + outside a code span carries its own backslash, while *bold*,
// _italic_ and `code` markers stay live. Interpolations go through mdv2.

function categoryLine(name: string, slug: string, prefix = ''): string {
  return mdv2`• *${name}* — ${mdv2raw(prefix)}\`${mdv2raw(escapeMarkdownV2Code(slug))}\``;
}

const FEATURES: Record<string, { column: 'ai_enabled' | 'chatter_enabled' | 'tg_enabled'; key: 'ai' | 'chatter' | 'tg'; name: string; on: string; off: string }> = {
  '/ai': {
    column: 'ai_enabled', key: 'ai', name: 'Cervello',
    on: '🧠 Cervello acceso. Taggatemi, teste di cazzo.',
    off: '🪫 Cervello spento in questo gruppo. Restano gli insulti vecchia scuola. /ai on per riaccendermi.',
  },
  '/impiccione': {
    column: 'chatter_enabled', key: 'chatter', name: 'Impiccione',
    on: '👃 Da adesso mi faccio i cazzi vostri: ogni tanto mi intrometto, pure sui vocali. Quando lo faccio, quel messaggio passa dall\'AI di Cloudflare. /impiccione off per zittirmi.',
    off: '🤐 Ok, parlo solo se mi chiamate.',
  },
  '/tg': {
    column: 'tg_enabled', key: 'tg', name: 'TG del gruppo',
    on: '📺 TG acceso: tengo da parte i vostri messaggi per 24 ore e alle {ora} vi sputtano tutti. /tg per averlo subito, /tg off per spegnerlo e cancellare tutto.',
    off: '📺 TG spento e messaggi cancellati. Codardi.',
  },
};

export async function handleSlashCommand(
  text: string,
  chatId: string,
  userId: string,
  env: Env,
  api: TelegramApi,
  chatType = 'private'
): Promise<CommandResult> {
  const cmd = text.split(/\s+/)[0].toLowerCase().replace(/@\w+$/, ''); // strip @botname

  switch (cmd) {
    case '/start':
      await api.sendMessage(chatId,
        '🤖 *SborrBot* è qui\\!\n\n' +
        'Sono il bot più sborrante di Telegram\\. ' +
        'Scrivi /help per vedere tutti i comandi\\.\n\n' +
        '_Scrivi "insulta \\[nome\\]" per cominciare il divertimento\\!_',
        'MarkdownV2'
      );
      return { handled: true, command: '/start' };

    case '/help':
      await api.sendMessage(chatId,
        '📋 *Comandi SborrBot*\n\n' +
        '🔤 *Testo:*\n' +
        '• `insulta [nome]` — Insulta qualcuno\n' +
        '• `insulta combo [nome]` — Triplo insulto devastante\n' +
        '• `minaccia [nome]` — Minaccia qualcuno\n' +
        '• `necrologio [nome]` — Necrologio pre\\-mortem\n' +
        '• `processo [nome]` — Verdetto del Tribunale SborrBot\n' +
        '• `cv [nome]` / `curriculum [nome]` — CV disastroso\n' +
        '• `complimento [nome]` — Complimento backhanded\n' +
        '• `dottore [nome]` / `diagnosi [nome]` — Referto medico assurdo\n' +
        '• `chi è [nome]` / `presentami [nome]` — Bio inventata e volgare\n' +
        '• `autopsia [nome]` — Referto autoptico volgare\n' +
        '• `televendita [nome]` — Televendita stile Mastrota\n' +
        '• `asta [nome]` — Asta eBay devastante\n' +
        '• `esorcismo [nome]` — Rituale d\'esorcismo\n' +
        '• `notizia` — Notizia flash su un membro del gruppo\n' +
        '• `segreto` — Storia torbida tra due membri del gruppo\n' +
        '• `complotto` — Teoria del complotto su due membri\n' +
        '• `intercettazione` — Intercettazione telefonica tra due membri\n' +
        '• `eredità` / `testamento` — Testamento assurdo con due membri\n' +
        '• `fact check` — Fact check inventato e assurdo\n' +
        '• `ricetta` — Ricetta disgustosa dello chef\n' +
        '• `bestemmia` — Una bella bestemmia\n' +
        '• `come diceva mio nonno` — Saggezza del nonno\n' +
        '• `buongiorno` / `buonanotte` / `ciao` — Saluti\n\n' +
        '🔮 *Speciali:*\n' +
        '• `oroscopo [segno]` — Oroscopo dello sborrone\n' +
        '• `meteo [città]` — Meteo volgare in tempo reale\n' +
        '• `frase celebre` / `citazione` / `perla di saggezza` — Citazione trash\n\n' +
        '😭 *Auto\\-trigger:*\n' +
        '• Scrivi `grazie` — risposta adeguata\n' +
        '• Scrivi `auguri` / `buon compleanno` — auguri del cazzo\n' +
        '• Scrivi `sono il migliore` / `sono forte` / `sono bravo` — demolizione ego\n' +
        '• Scrivi "ho fame", "sono stanco/a" ecc\\. — risposta sarcastica\n' +
        '• Scrivi "la mia ex" / "il mio ex" — messaggio dall\'ex 💔\n' +
        '• Scrivi "terapia" / "psicologo" — seduta di terapia 🧠\n' +
        '• Scrivi "juve" / "juventus" — reazione immediata 💩\n\n' +
        '📸 *Foto:*\n' +
        '• `fica` / `culo` / `tette` — Foto hot\n' +
        '• `degrado` — Immagini cursed\n\n' +
        '🔊 *Audio:*\n' +
        '• `germano mosconi` — Il mitico Germano\n' +
        '• `christian de sica` — Christian De Sica\n' +
        '• `homer simpson` — Homer Simpson\n' +
        '• `i soliti idioti` — I Soliti Idioti\n' +
        '• `richard benson` — Richard Benson\n\n' +
        '🎨 *Sticker:*\n' +
        '• `apple` — Steve Jobs\n' +
        '• `banana` / `minion` — Minion\n' +
        '• `non ci sono` — Disapprovazione\n\n' +
        '⚙️ *Controllo:*\n' +
        '• `@SborrrrBot\\_bot qualsiasi cosa` — Ti risponde l\'AI, male\n' +
        '• `/ai on` e `/ai off` — Accende o spegne l\'AI in questo gruppo\\n' +
        '• `/impiccione on` — Mi intrometto ogni tanto, anche sui vocali\\n' +
        '• `/tg on` — TG del gruppo ogni sera \\(`/tg` per averlo subito\\)\\n' +
        '• Rispondi a un vocale taggandomi — Processo al vocale\\n' +
        '• `zitto sborrbot` — Metti in pausa\n' +
        '• `sveglia sborrbot` — Riattiva\n\n' +
        '📂 /testo /foto /audio /sticker — Liste per categoria\n' +
        'ℹ️ /info — Info sul bot\n\n' +
        '🔒 *Privacy \\(GDPR\\):*\n' +
        '• /privacy — Informativa privacy\n' +
        '• /mydata — Visualizza i tuoi dati\n' +
        '• /deleteme — Cancella tutti i tuoi dati',
        'MarkdownV2'
      );
      return { handled: true, command: '/help' };

    case '/info':
      await api.sendMessage(chatId,
        '🤖 *SborrBot v1\\.0*\n\n' +
        'Il bot più sborrante di Telegram\\!\n' +
        'Ispirato al leggendario SpacoBot\\.\n\n' +
        '🏗️ Powered by Cloudflare Workers \\+ D1 \\+ R2',
        'MarkdownV2'
      );
      return { handled: true, command: '/info' };

    case '/testo': {
      const categories = await getCategoryList(env.DB, 'text');
      const list = categories.map(c => categoryLine(c.name, c.slug)).join('\n');
      await api.sendMessage(chatId,
        `📝 *Categorie Testo:*\n\n${list || '_Nessuna categoria disponibile_'}`,
        'MarkdownV2'
      );
      return { handled: true, command: '/testo' };
    }

    case '/foto': {
      const categories = await getCategoryList(env.DB, 'photo');
      const list = categories.map(c => categoryLine(c.name, c.slug, 'scrivi ')).join('\n');
      await api.sendMessage(chatId,
        `📸 *Categorie Foto:*\n\n${list || '_Nessuna categoria disponibile_'}`,
        'MarkdownV2'
      );
      return { handled: true, command: '/foto' };
    }

    case '/audio':
    case '/audioeffettisonori':
    case '/audiochristiandesica':
    case '/audiohomersimpson':
    case '/audiosolitiidioti':
    case '/audiorichardbenson':
    case '/audiovari': {
      const categories = await getCategoryList(env.DB, 'audio');
      const list = categories.map(c => categoryLine(c.name, c.slug.replace(/-/g, ' '), 'scrivi ')).join('\n');
      await api.sendMessage(chatId,
        `🔊 *Categorie Audio:*\n\n${list || '_Nessuna categoria disponibile_'}`,
        'MarkdownV2'
      );
      return { handled: true, command: '/audio' };
    }

    case '/sticker': {
      const categories = await getCategoryList(env.DB, 'sticker');
      const list = categories.map(c => categoryLine(c.name, c.slug.replace('sticker-', ''), 'scrivi ')).join('\n');
      await api.sendMessage(chatId,
        `🎨 *Categorie Sticker:*\n\n${list || '_Nessuna categoria disponibile_'}`,
        'MarkdownV2'
      );
      return { handled: true, command: '/sticker' };
    }

    case '/ai':
    case '/impiccione':
    case '/tg': {
      if (chatType === 'private') {
        await api.sendMessage(chatId, 'Questo comando si usa nei gruppi, porcoddio. In privato ti rispondo sempre.');
        return { handled: true, command: cmd };
      }
      const feature = FEATURES[cmd];
      const arg = text.split(/\s+/)[1]?.toLowerCase();
      const state = await getGroupAi(env.DB, chatId);
      if (arg === 'on' || arg === 'off') {
        await setGroupSwitch(env.DB, chatId, feature.column, arg === 'on');
        await api.sendMessage(chatId, arg === 'on' ? feature.on.replace('{ora}', (await getBotSettings(env.DB)).tgTime) : feature.off);
      } else if (cmd === '/tg' && state.tg && state.ai) {
        await sendNewscast(env, api, chatId, { userId, username: null }, true);
      } else {
        await api.sendMessage(chatId, `${feature.name}: ${state[feature.key] ? 'ACCESO' : 'SPENTO'}. Usa ${cmd} on oppure ${cmd} off.`);
      }
      return { handled: true, command: cmd };
    }

    case '/privacy':
      await api.sendMessage(chatId,
        '🔒 *Informativa Privacy — SborrBot*\n\n' +
        '*Dati raccolti:*\n' +
        '• ID Telegram \\(chat e utente\\)\n' +
        '• Username \\(se disponibile\\)\n' +
        '• Comandi inviati e tipo di risposta\n' +
        '• Data e ora di ogni interazione\n\n' +
        '*Intelligenza artificiale:* se mi tagghi, mi rispondi o mi scrivi in privato, quel messaggio viene elaborato da Cloudflare Workers AI per generare la risposta\\. Non viene salvato né usato per addestrare modelli\\. Lo stesso vale per i vocali che mi fate giudicare\\. Ogni tanto qualche messaggio non rivolto a me passa dall\'AI\\. I messaggi del gruppo restano salvati al massimo 24 ore per il telegiornale\\. Si spegne con /impiccione off e /tg off\\.\n\n' +
        '*Finalità:* funzionamento del bot e statistiche di utilizzo\\.\n' +
        '*Conservazione:* i log vengono eliminati automaticamente dopo 90 giorni\\.\n' +
        '*Base giuridica:* legittimo interesse \\(Art\\. 6\\.1\\.f GDPR\\)\\.\n\n' +
        '*I tuoi diritti \\(GDPR\\):*\n' +
        '• /mydata — Visualizza i dati raccolti su di te\n' +
        '• /deleteme — Cancella tutti i tuoi dati\n\n' +
        '_Titolare: il gestore del bot\\. Per richieste: contatta l\'admin del gruppo\\._',
        'MarkdownV2'
      );
      return { handled: true, command: '/privacy' };

    case '/mydata': {
      const stats = await getUserStats(env.DB, userId);
      if (!stats) {
        await api.sendMessage(chatId,
          '📊 *I tuoi dati*\n\nNon ho dati registrati su di te\\.',
          'MarkdownV2'
        );
      } else {
        await api.sendMessage(chatId,
          mdv2`📊 *I tuoi dati su SborrBot*\n\n• *Comandi registrati:* ${stats.totalCommands}\n• *Prima interazione:* ${stats.firstSeen ?? 'n/d'}\n• *Ultima interazione:* ${stats.lastSeen ?? 'n/d'}\n\n_Usa /deleteme per cancellare tutti i tuoi dati\\._`,
          'MarkdownV2'
        );
      }
      return { handled: true, command: '/mydata' };
    }

    case '/deleteme': {
      const deleted = await deleteUserData(env.DB, userId);
      if (deleted === 0) {
        await api.sendMessage(chatId,
          '🗑️ *Cancellazione dati*\n\nNon avevi dati da cancellare\\.',
          'MarkdownV2'
        );
      } else {
        await api.sendMessage(chatId,
          mdv2`🗑️ *Cancellazione dati completata*\n\nHo eliminato *${deleted}* record associati al tuo account\\.\n_I tuoi dati sono stati rimossi in conformità all'Art\\. 17 GDPR\\._`,
          'MarkdownV2'
        );
      }
      return { handled: true, command: '/deleteme' };
    }

    default:
      return { handled: false };
  }
}
