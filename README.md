# SborrBot

<p align="center">
  <br>
  <a href="https://t.me/SborrrrBot_bot?startgroup=true">
    <img src=".github/add-to-group.svg" alt="FICCALO NEL GRUPPO — PREMI QUI, BRUTTO PORCO" width="620">
  </a>
  <br>
  <a href="https://t.me/SborrrrBot_bot?startgroup=true">
    <img src=".github/add-to-group-hover.svg" alt="CHE ASPETTI? HAI PAURA? CAGASOTTO." width="380">
  </a>
  <br>
  <sub><b>Clicca il bottone qua sopra, non fare il timido del cazzo. Il tuo gruppo ha bisogno di essere devastato.</b></sub>
  <br><br>
</p>

<p align="center">
  <a href="https://github.com/amargiovanni/SborrBot/actions/workflows/ci.yml"><img src="https://github.com/amargiovanni/SborrBot/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <img src="https://img.shields.io/badge/TypeScript-bestemmie_tipizzate-3178c6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Cloudflare_Workers-edge-f38020?logo=cloudflare&logoColor=white" alt="Cloudflare Workers">
  <img src="https://img.shields.io/badge/Astro-7-bc52ee?logo=astro&logoColor=white" alt="Astro 7">
  <img src="https://img.shields.io/badge/test-78-22c55e" alt="78 test">
  <img src="https://img.shields.io/badge/costo-0_%E2%82%AC-ff2e97" alt="0 euro">
  <a href="LICENSE"><img src="https://img.shields.io/badge/licenza-MIT-lightgrey" alt="MIT"></a>
</p>

**Il bot Telegram piu sborrante che esista.** Ispirato al leggendario SpacoBot, ma piu cattivo, piu scurrile, piu bastardo e con un pannello admin che manco la NASA. Sotto il cofano: due Cloudflare Worker, un database D1, un bucket R2, un cervello su Workers AI, una coda di broadcast fatta in casa e **78 test** che girano dentro `workerd`. Il tutto sul piano Free, perche le porcherie si fanno gratis.

**Sito**: [sborrbot.soapboxmargio.workers.dev](https://sborrbot.soapboxmargio.workers.dev)

<p align="center">
  <img src=".github/screenshots/mobile.webp" alt="Landing, generatore di insulti, dashboard e scheduler su smartphone (dati di prova)" width="900">
  <br><sub>Pensato per il pollice. Numeri e gruppi nel pannello sono dati di prova.</sub>
</p>

### Indice

[Cosa fa](#che-cazzo-fa-questo-bot) · [Comandi](#comandi-testuali-scrivi-e-godi) · [Architettura](#architettura) · [Anatomia di un messaggio](#anatomia-di-un-messaggio) · [Decisioni tecniche](#le-decisioni-tecniche-cioe-la-roba-bella) · [Dati](#modello-dati) · [Sicurezza](#sicurezza) · [Privacy](#privacy-e-gdpr) · [Setup](#setup) · [Deploy](#deploy) · [Runbook](#runbook-quando-va-tutto-a-puttane) · [Test e CI](#testing-e-ci)

---

## Che cazzo fa questo bot?

SborrBot e un bot di intrattenimento per gruppi Telegram che risponde a keyword naturali (niente slash del cazzo per i comandi principali). Scrivi "insulta Mario" e il bot gli fa il culo a strisce. Scrivi "bestemmia" e ti parte un porco dio che Germano Mosconi si gira nella tomba. Scrivi IN CAPSLOCK E IL BOT TI RISPONDE PERCHE SEI UN COGLIONE CHE URLA.

Ha **50+ comandi**, reagisce automaticamente con le emoji ai messaggi, ha un sistema di messaggi programmati per bombardare i gruppi, un meteo che ti dice il tempo e poi ti insulta, e un backoffice admin con dashboard, analytics e gestione contenuti che manco Pornhub Premium.

---

## Comandi Testuali (scrivi e godi)

### Insulti e Devastazione Personale

| Comando | Che cazzo fa |
|---------|-------------|
| `insulta [nome]` | Genera un insulto personalizzato per la vittima designata. 50+ varianti, mai lo stesso due volte (o quasi) |
| `insulta combo [nome]` | Triplo insulto devastante in sequenza. FATALITY. BRUTALITY. Il nome viene demolito tre volte di fila senza pieta |
| `minaccia [nome]` | Minaccia di morte (scherzosa... forse) il malcapitato. Roba che i Carabinieri bussano alla porta |
| `necrologio [nome]` | Elogio funebre del designato. Riposa in pace, pezzo di merda |
| `processo [nome]` | Processo penale completo con sentenza. Il giudice e il bot, e il bot non perdona |
| `cv [nome]` | Curriculum vitae devastante. Se lo mandi a un colloquio con sto CV lo assumono al circo |
| `complimento [nome]` | Un complimento... a modo nostro. Tipo "sei la prova che dio ha il senso dell'umorismo" |

### Referti Medici e Scientifici

| Comando | Che cazzo fa |
|---------|-------------|
| `autopsia [nome]` | Referto autoptico dettagliato. Causa della morte: essere un coglione |
| `diagnosi [nome]` | Diagnosi medica impietosa. Il dottore consiglia l'eutanasia |
| `esorcismo [nome]` | Rituale di esorcismo completo. Il demone se ne va perche pure lui si e rotto il cazzo |

### Profili e Presentazioni

| Comando | Che cazzo fa |
|---------|-------------|
| `chi e [nome]` | Presentazione biografica del soggetto. Wikipedia degli stronzi |
| `giudizio [nome]` | Giudizio insindacabile e definitivo. La corte ha deciso: sei una merda |
| `tinder [nome]` | Profilo Tinder della vittima. Bio, interessi, red flags. Swipe left garantito |

### Televendite e Commercio

| Comando | Che cazzo fa |
|---------|-------------|
| `televendita [nome]` | Il nome viene venduto in televendita stile Mastrota. "MA NON E FINITA QUI!" Prezzo stracciato perche vale poco |
| `asta [nome]` | Asta eBay del soggetto. Descrizione prodotto, difetti, spedizione, feedback negativi. Base d'asta: 1 centesimo |

### Saggezza Popolare e Filosofia Spicciola

| Comando | Che cazzo fa |
|---------|-------------|
| `bestemmia` | Una bella bestemmia fresca fresca. Germano Mosconi approved |
| `come diceva mio nonno` | Saggezza popolare rivisitata in chiave scurrile. Il nonno ne sapeva di piu di Confucio |
| `frase celebre` / `citazione` | Perla di saggezza. Frasi celebri... rivisitate |
| `profezia` | Profezia personalizzata per chi scrive. Nostradamus era un dilettante |
| `consiglio` | Consiglio (non) utile. Se lo segui, peggio per te |
| `motivazione` | Frase motivazionale... a modo nostro. Per iniziare la giornata col piede sbagliato |
| `fact check` | Fact check del cazzo. Verifica di fatti inventati con fonti inesistenti |
| `ricetta` | Ricetta dello chef. Ingredienti: bestemmie e disperazione |

### Saluti e Convenevoli

| Comando | Che cazzo fa |
|---------|-------------|
| `buongiorno` / `buonanotte` / `ciao` | Saluti personalizzati dallo Sborratore. Neanche tua madre ti saluta cosi |
| `grazie` | Ringraziamento con la delicatezza che ci contraddistingue |
| `auguri` / `buon compleanno` | Auguri personalizzati. Un anno piu vicino alla morte, congratulazioni |

### Oroscopo e Meteo

| Comando | Che cazzo fa |
|---------|-------------|
| `oroscopo [segno]` | Oroscopo osceno per tutti i 12 segni. Se non specifichi il segno ne becca uno a caso e ti insulta lo stesso |
| `meteo [citta]` | Meteo REALE via OpenWeatherMap + commento da stronzi. Ti dice che piove e poi ti prende per il culo. 8 categorie meteo con 8 template ciascuna |

### Comandi di Gruppo (coinvolgono membri random)

Questi comandi pescano membri random dal gruppo per creare scenari assurdi. Piu persone scrivono nel gruppo, piu vittime ci sono da pescare.

| Comando | Che cazzo fa |
|---------|-------------|
| `notizia` | FLASH NEWS che coinvolge un membro random del gruppo. Breaking news: Luca ha fatto una cagata pazzesca |
| `segreto` | Rivela un segreto tra due membri random. "Ho scoperto che Marco e Luigi..." |
| `bollettino` | Bollettino ufficiale del gruppo. Comunicati stampa surreali |
| `complotto` | Teoria del complotto che coinvolge due membri. I poteri forti non vogliono che tu sappia |
| `intercettazione` | Intercettazione telefonica tra due membri random. Roba da Guardia di Finanza |
| `eredita` / `testamento` | Testamento aperto: un membro lascia le sue cose a un altro. Spoiler: lascia solo debiti e vergogna |

---

## Auto-trigger (il bot risponde ai cazzi tuoi)

SborrBot non aspetta che lo chiami. Lui ASCOLTA. Lui GIUDICA. Lui RISPONDE quando gli pare.

### Squadre di Calcio

Nomina una squadra e il bot ti asfalta.

| Keyword | Che succede |
|---------|-------------|
| `juve`, `juventus`, `gobbi`, `bianconeri` | Insulti anti-Juve + reazione 💩 |
| `roma`, `romanista`, `giallorossi`, `trigoria` | Insulti anti-Roma + reazione 🤡 |
| `lazio`, `laziale`, `biancocelesti` | Insulti anti-Lazio + reazione 🤡 |
| `milan`, `milanista`, `rossoneri` | Insulti anti-Milan + reazione 🤡 |

### Lamenti e Piagnistei

| Keyword | Che succede |
|---------|-------------|
| `ho fame`, `sono stanco`, `che noia`, `sono triste`, `che palle` | Ti prende per il culo perche sei un piagnone + reazione 🤣 |

### Ego Smisurato

| Keyword | Che succede |
|---------|-------------|
| `sono il migliore`, `sono forte`, `sono un genio` | Ridimensionamento brutale. Riportato sulla terra col paracadute rotto |

### Stereotipi Regionali

| Keyword | Che succede |
|---------|-------------|
| `napoli`, `pizza`, `maradona`, `pulcinella`, `camorra`, `vesuvio`, `sfogliatella`, `baba`, `ragu`, `fuorigrotta` | Stereotipi napoletani a raffica + reazione 🍕 |

### Palestra e Fitness

| Keyword | Che succede |
|---------|-------------|
| `palestra`, `dieta`, `fitness`, `crossfit`, `proteine` | Prese per il culo fitness. "Ah fai crossfit? Cioe paghi per farti male?" |

### Ex e Relazioni

| Keyword | Che succede |
|---------|-------------|
| `la mia ex`, `il mio ex`, `ex ragazza`, `ex ragazzo` | Commenti sulla tua vita sentimentale disastrosa + reazione 💔 |

### Terapia e Salute Mentale

| Keyword | Che succede |
|---------|-------------|
| `terapia`, `psicologo`, `seduta` | "Ci credo che vai dallo psicologo, ti serve" + reazione 🧠 |

### Vita di merda quotidiana

| Keyword | Che succede |
|---------|-------------|
| `inter`, `interista`, `nerazzurri` | Anti-Inter |
| `lunedi` · `venerdi`, `weekend` | Il calendario ti insulta |
| `lavoro`, `ufficio`, `riunione`, `il capo` | Solidarieta' zero |
| `soldi`, `stipendio`, `bolletta`, `mutuo` | Sei povero e te lo ricorda |
| `birra`, `vino`, `spritz`, `sbronza` | Il tuo fegato ringrazia |
| `calcetto` | Le tue ginocchia |
| `sesso`, `scopare`, `trombare` | Magari |
| `cesso`, `cagare`, `diarrea` | Alta letteratura |
| `traffico`, `parcheggio`, `multa` | Madonne in coda |
| `vegano`, `tofu`, `seitan` | Grigliata negata |
| `fantacalcio` | Hai lasciato la tripletta in panchina |

### CAPSLOCK (IL BOT SENTE CHE URLI)

Se scrivi un messaggio di 10+ caratteri con il 70%+ in MAIUSCOLO, il bot ti risponde perche stai urlando come un coglione. Stai calmo, cazzo.

### RISPOSTE AI (LO TAGGHI E SI INCAZZA)

Tagga `@SborrrrBot_bot`, rispondi a un suo messaggio o scrivigli in privato: risponde sul pezzo con **Gemma 4 26B su Workers AI**, sempre da porco psicopatico.

- I comandi espliciti (`insulta Gigi`, `oroscopo leone`) restano quelli di prima.
- Quota gratuita di Cloudflare (10.000 neuroni al giorno, circa 2.500 risposte), massimo 100 a testa: finita la quota, ti dice che ha finito la benzina (o che è occupato con tua madre) e che torna all'una di notte, alle due con l'ora legale. Le frasi stanno nella categoria "AI a secco" del pannello.
- Il messaggio va al modello e non viene salvato.
- Se qualcuno parla di farsi del male, resta sboccato ma niente insulti e niente trigger.
- Ogni gruppo la accende o spegne con `/ai on` e `/ai off`. Dal pannello: per gruppo (pagina Gruppi) o ovunque (Regole).
- La pagina **AI** del pannello mostra neuroni di oggi, risposte, gruppi e utenti che consumano di più.

### VOCALI, INTROMISSIONI E TG DEL GRUPPO

| Cosa | Come |
|------|------|
| **Processo al vocale** | Rispondi a un vocale taggandolo (o mandaglielo in privato). Whisper trascrive, Gemma emette la sentenza. Massimo 3 minuti |
| **Impiccione** | `/impiccione on`: ogni tanto entra da solo in una conversazione, pure sui vocali. Al massimo una volta ogni 2 ore per gruppo (modificabile dal pannello) |
| **TG del gruppo** | Ogni sera alle 20 italiane (ora modificabile dal pannello), se si sono scritti almeno 5 messaggi (soglia modificabile dal pannello), va in onda il telegiornale infame. A richiesta con `/tg` |

Impiccione e TG sono **accesi** in tutti i gruppi: `/impiccione off` e `/tg off` li spengono. Il TG e l'unica cosa che conserva messaggi, per al massimo 24 ore; `/tg off` li cancella. `/ai off` spegne tutto quanto.

### IMMAGINI NUOVE, COL TUO OK

Ogni giorno il bot si inventa immagini (FLUX su Workers AI, niente persone vere e niente sesso) per `degrado`, `cibo`, `animali`, `diavolo`, `postumi`, `ufficio`, `cessi`, `ferie`, `vomito`, `piedi`, `frigo`, `inferno`, `santini`, `scheletro`, `discoteca` e `nonna`, ognuna con la sua didascalia infame. Finiscono nella pagina **Proposte** del pannello: accetti o scarti, e solo quelle accettate arrivano nei gruppi. Quante al giorno si decide nelle Impostazioni.

---

## Reazioni Emoji Automatiche

Il bot reagisce automaticamente ai messaggi con emoji, come un amico stronzo che mette le faccine sotto i tuoi post:

| Trigger | Reazione |
|---------|----------|
| Keyword Juventus | 💩 |
| Lamenti e piagnistei | 🤣 |
| Bestemmie | 😱 |
| Roba napoletana | 🍕 |
| Calcio generico | 🤡 |
| Ex e relazioni | 💔 |
| Terapia | 🧠 |

---

## Comandi Foto (NSFW)

| Comando | Che fa |
|---------|--------|
| `fica` | Invia una foto di fica random |
| `culo` | Culi. Tanti culi. |
| `tette` | Tette. Che domande. |
| `degrado` | Il peggio del peggio. Roba che ti fa rivalutare le tue scelte di vita |

> I contenuti NSFW li devi caricare tu dal backoffice. Il bot non genera porno da solo (ancora).

---

## Comandi Audio

| Comando | Chi parla |
|---------|-----------|
| `germano mosconi` | Il mitico Germano Mosconi. PORCO DIO IN DIRETTA. |
| `christian de sica` | Le perle di Christian De Sica. "E allora? VACANZE DI NATALE!" |
| `homer simpson` | D'oh! Le citazioni di Homer |
| `i soliti idioti` | Audio de I Soliti Idioti. "ESAGERATO!" |
| `richard benson` | IL GRANDE RICHARD BENSON. ROMPETE TUTTO! |
| `effetti sonori` | Effetti sonori vari per ogni occasione |

> Il sistema di caching salva il `telegram_file_id` dopo il primo invio. Le volte successive il bot manda il file istantaneamente senza ri-scaricarlo da R2. Piu veloce di te a venire.

---

## Sticker

| Comando | Sticker |
|---------|---------|
| `apple` | Steve Jobs che ti giudica |
| `banana` / `minion` | Minion del cazzo |
| `non ci sono` | Sticker di disapprovazione totale |

---

## Controllo

| Comando | Effetto |
|---------|---------|
| `zitto sborrbot` | Metti a cuccia il bot nel gruppo. Sta zitto ma non se ne va, come il tuo coinquilino |
| `sveglia sborrbot` | Risveglia la bestia. Preparate l'ano |

---

## Messaggi Programmati (Broadcast)

SborrBot ha un sistema di messaggi programmati che ti permette di bombardare i gruppi a orari prestabiliti. Come una sveglia, ma peggio.

| Tipo | Come funziona |
|------|---------------|
| **Una tantum** | Mandi un messaggio a una data/ora specifica. Poi basta, come la tua ex |
| **Giornaliero** | Ogni giorno alla stessa ora. Il buongiornissimo automatico che nessuno ha chiesto |
| **Settimanale** | Un giorno specifico della settimana. Per ricordarti che il lunedi fa schifo |

Puoi mandare a **tutti i gruppi attivi** o a un **gruppo specifico**. Configurabile dal backoffice nella sezione Scheduler.

Il cron gira **ogni minuto** per controllare se ci sono messaggi da sparare. Precisione svizzera al servizio della cazzata.

---

## Slash Commands

| Comando | Descrizione |
|---------|-------------|
| `/start` | Messaggio di benvenuto. Il bot si presenta come il pezzo di merda che e |
| `/help` | Lista completa dei comandi. Questa lista, ma su Telegram |
| `/info` | Info sul bot e crediti |
| `/testo` | Lista categorie testo |
| `/foto` | Lista categorie foto |
| `/audio` | Lista categorie audio |
| `/sticker` | Lista categorie sticker |
| `/ai on` · `/ai off` | Accende o spegne le risposte AI nel gruppo |
| `/impiccione on` · `off` | Intromissioni non richieste |
| `/tg` · `/tg on` · `off` | TG del gruppo |
| `/privacy` | Informativa privacy (GDPR Art. 13). Si, pure il bot delle bestemmie rispetta il GDPR |
| `/mydata` | Visualizza i tuoi dati (GDPR Art. 15). Scopri quante volte hai scritto "fica" |
| `/deleteme` | Cancella tutti i tuoi dati (GDPR Art. 17). Diritto all'oblio, come se non fossi mai esistito |

---

## Architettura

```mermaid
flowchart LR
    TG([Telegram]) -- "POST /webhook<br/>+ secret token" --> BOT
    CRON((Cron)) -- "ogni minuto<br/>e alle 03:00 UTC" --> BOT
    ADMIN([Tu, col telefono]) -- "HTTPS + Turnstile" --> WEB

    subgraph CF [Cloudflare, piano Free]
        BOT[sborrbot-worker<br/>bot e cron]
        WEB[sborrbot<br/>Astro 7 SSR + asset statici]
        D1[(D1<br/>sborrbot-db)]
        R2[(R2 privato<br/>sborrbot-media)]
        BOT <--> D1
        WEB <--> D1
        BOT <--> R2
        WEB <--> R2
    end

    BOT -- Bot API --> TG
    BOT -- "tag e risposte" --> AI[Workers AI<br/>Gemma 4 26B]
    BOT -- meteo --> OWM([OpenWeatherMap])
```

Due Worker separati, stesso database e stesso bucket. Il bot non sa che esiste il pannello: si parlano solo attraverso D1. Se il pannello esplode, il bot continua a insultare.

| Componente | Tecnologia |
|-----------|------------|
| **Bot** | Cloudflare Worker, TypeScript, zero framework |
| **Sito e pannello** | Astro 7 SSR + Tailwind CSS su Workers con asset statici |
| **Database** | D1 (SQLite), migrazioni SQL versionate |
| **Media** | R2, bucket privato, niente URL pubblici |
| **Auth** | Passkey (WebAuthn), sessioni su D1, Turnstile, rate limit sul login |
| **AI** | Workers AI, quota gratuita |
| **Messaggi** | Telegram MarkdownV2 |
| **Test** | Vitest + `@cloudflare/vitest-plugin` (bot), Vitest (pannello) |
| **CI** | GitHub Actions con action pinnate per SHA, `npm audit`, Dependabot |

## Anatomia di un messaggio

Qualcuno scrive `insulta Mario`. In mezzo secondo succede questo:

```mermaid
sequenceDiagram
    participant T as Telegram
    participant W as sborrbot-worker
    participant D as D1

    T->>W: POST /webhook
    W->>W: confronto del secret a tempo costante
    W->>W: e' "zitto" o "sveglia"? (funziona anche da muto)
    W->>D: il gruppo e' attivo e non bannato?
    W->>D: impostazioni del pannello e comandi nell'ultimo minuto
    Note over W,D: oltre il limite il bot ignora. Gli slash passano sempre
    W-->>T: reazione emoji (fire and forget)
    W->>D: frase a caso della categoria
    W->>W: templateToV2: placeholder + escaping
    W->>T: sendMessage (se 429 e retry_after <= 5s, un altro giro)
    W->>D: log del comando
    W->>T: 200 OK, sempre
```

L'ordine del dispatcher (`worker/src/bot.ts`), primo che prende vince:

1. **controllo** (`zitto` / `sveglia`)
2. **slash** (`/start`, `/mydata`, ...)
3. **testo** (keyword, comandi col nome, auto-trigger)
4. **media** (audio e foto, spegnibili dal pannello)
5. **sticker**
6. **CAPSLOCK**, l'ultima spiaggia

Se il messaggio e' rivolto al bot (tag, risposta o chat privata) e non e' un comando, va dritto all'AI.

## Le decisioni tecniche, cioe la roba bella

### MarkdownV2 senza bestemmiare (in modo involontario)

MarkdownV2 ha **18 caratteri sacri** (`_ * [ ] ( ) ~ \` > # + - = | { } . !`) piu il backslash. Ne scappa uno e Telegram risponde 400: messaggio perso. Due strumenti in `worker/src/utils/markdown.ts`:

- `mdv2` e' un tagged template: il testo scritto nel codice resta formattato, **ogni valore interpolato** viene escapato.
- `templateToV2` lavora sulle frasi del database, scritte da umani. Restano vivi solo `*grassetto*`, `_corsivo_` e `` `codice` `` in coppia e non incollati a una parola, quindi `c*zzo` e `snake_case` escono cosi come sono. Tutto il resto e' testo.

```ts
templateToV2('*{name}* e un c*zzone. Fine!', { name: 'mario.rossi' })
// -> *mario\.rossi* e un c\*zzone\. Fine\!
```

### Broadcast a 50 e passa gruppi col piano Free

Un Worker Free puo fare **50 subrequest per invocazione**. Sparare a tutti i gruppi in un colpo significa perderne per strada. Quindi il cron non invia: **accoda**, poi smaltisce.

```mermaid
flowchart LR
    A[cron: ogni minuto] --> B{messaggio<br/>in scadenza?}
    B -- si --> C[claim atomico<br/>UPDATE ... WHERE non inviato oggi]
    C -- "1 riga toccata" --> D[INSERT ... SELECT<br/>in broadcast_queue]
    B -- no --> E
    D --> E[DELETE ... RETURNING<br/>le 25 consegne piu vecchie]
    E --> F[sendMessage x 25<br/>Promise.allSettled]
```

- Il **claim atomico** impedisce a due cron sovrapposti di mandare due volte il buongiornissimo.
- `DELETE ... RETURNING` prende e toglie in un colpo solo: nessuna riga viene presa due volte.
- 25 al minuto: 54 gruppi si svuotano in 3 giri.
- Compromesso dichiarato: la consegna e' **al piu una volta**. Se l'invio fallisce finisce nei log e non si riprova, meglio un insulto in meno che due uguali.

### Media: si carica una volta sola

Al primo invio il file parte da R2 e Telegram restituisce un `telegram_file_id`, che finisce in D1. Dalla seconda volta si manda solo l'ID: niente letture da R2, niente upload, istantaneo. Tipo lo sborratore precoce, ma in senso buono.

### Il generatore in homepage non chiama nessuno

"Fatti insultare gratis" gira tutto nel browser: frasi nella pagina, nessuna API, il nome che scrivi non lascia il telefono.

### Mobile first davvero

Sotto i 768px le tabelle diventano schede, le categorie chip scorrevoli, le finestre fogli che salgono dal basso, e c'e' un dock in basso con il tasto 💥 che apre tutte le sezioni. Campi a 16px, cosi iOS non zooma a caso.

## Messaggi e orari

Gli orari dello scheduler sono in **ora italiana** (`Europe/Rome`), ora legale compresa. Il cron converte a ogni giro: l'ora che salta a marzo non fa perdere messaggi, quella ripetuta a ottobre non li raddoppia.

## Modello dati

```mermaid
erDiagram
    categories ||--o{ text_responses : contiene
    categories ||--o{ media : contiene
    groups ||--o{ group_settings : configura
    scheduled_messages ||..o{ broadcast_queue : genera
    categories { text slug text type int is_active }
    text_responses { text content int is_active }
    media { text r2_key text telegram_file_id }
    groups { text telegram_chat_id int is_active int is_banned int ai_enabled }
    ai_usage { text telegram_user_id text kind text outcome real neurons }
    group_messages { text telegram_chat_id text name text text }
    command_logs { text telegram_user_id text command text created_at }
    bot_config { text key text value }
    sessions { text token "solo hash SHA-256" text scope text expires_at }
    passkeys { text id text public_key int counter }
    scheduled_messages { text schedule_type text scheduled_at }
    broadcast_queue { text chat_id text message_text }
```

12 tabelle, piu `d1_migrations` di Wrangler. Le 2500+ frasi arrivano con le migrazioni. I file media **non sono nel repo**: si caricano dal pannello.

Chiavi di `bot_config` che il bot legge davvero:

| Chiave | Effetto |
|--------|---------|
| `rate_limit_per_minute` | Comandi al minuto per utente. `0` = nessun limite. Gli slash sono sempre esenti |
| `nsfw_default` | `false` spegne le foto in tutti i gruppi |
| `audio_default` | `false` spegne gli audio in tutti i gruppi |
| `ai_replies` | `false` spegne l'AI ovunque |

## Il pannello

| Sezione | Che ci fai |
|---------|------------|
| **Dashboard** | Comandi, gruppi attivi, trend, classifiche. Numeri per sentirti un CEO della merda |
| **AI** | Neuroni bruciati oggi, risposte, gruppi e utenti che consumano di piu |
| **Testi** | Frasi per categoria, placeholder `{name}`, `{name1}`, `{name2}`, import massivo fino a 500 |
| **Audio / Foto** | Upload su R2, max 50MB per file |
| **Sticker** | Si aggiungono col `file_id` di Telegram |
| **Categorie** | Crea, rinomina, spegni |
| **Gruppi** | Pausa, ban e interruttore AI per gruppo |
| **Log** | Chi ha chiesto cosa, dove e quando |
| **Scheduler** | Broadcast una tantum, giornalieri, settimanali |
| **Impostazioni** | Le chiavi qui sopra |

Ricerca globale con `⌘K` da desktop o la lente da telefono.

<details>
<summary><b>API del pannello</b> (tutte dietro sessione, tranne il login)</summary>

| Endpoint | Che fa |
|----------|--------|
| `POST /api/auth/login` · `POST /api/auth/logout` | Password (solo primo accesso e recupero) ed uscita |
| `POST /api/auth/passkey/options` · `verify` | Ingresso con passkey |
| `POST /api/passkeys/options` · `POST` `DELETE /api/passkeys` · `POST /api/passkeys/recovery-codes` | Gestione passkey e codici |
| `POST` `DELETE /api/content/texts` | Frasi |
| `POST /api/content/bulk-import` | Fino a 500 frasi |
| `POST /api/content/upload` | Media su R2 |
| `GET /api/content/serve-media` · `DELETE /api/content/media` | Anteprima e cancellazione media |
| `POST /api/content/stickers` | Sticker |
| `POST` `PUT` `DELETE /api/categories` | Categorie |
| `PUT /api/groups` | Stato dei gruppi e AI |
| `GET` `POST` `PUT` `DELETE /api/scheduler` | Messaggi programmati |
| `PUT /api/config` | Impostazioni |
| `GET /api/search?q=` | Ricerca (min 2 caratteri) |

</details>

## Sicurezza

Per essere un bot che manda bestemmie, la sicurezza e presa maledettamente sul serio.

| Cosa | Come |
|------|------|
| **Login che fallisce chiuso** | Manca un secret? `503`. Mai "allora entra pure" |
| **Passkey** | Obbligatoria: al primo accesso con password si registra, poi la password da sola non apre più |
| **Forza bruta** | 5 tentativi al minuto per IP + Turnstile |
| **Password** | Confronto a tempo costante |
| **Sessioni** | Token da 32 byte, in D1 solo l'hash, cookie `HttpOnly` `Secure` `SameSite=Strict`, 24h |
| **Webhook** | Secret di Telegram confrontato su digest SHA-256, a tempo costante. Secret mancante = `403` |
| **CSP** | `script-src 'self'` + Turnstile, niente `unsafe-inline` per gli script, `frame-ancestors 'none'` |
| **Altri header** | HSTS, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` |
| **SQL** | Input sempre passato con `.bind()` |

### Passkey: come non chiudersi fuori

Le passkey sono legate all'host esatto del pannello (cambiando dominio vanno registrate di nuovo). Dalla pagina **Passkey** se ne aggiungono o tolgono, nei primi 10 minuti dall'accesso. Al primo giro escono 10 codici di recupero monouso: con password e codice si registra una passkey nuova.

Persi sia i dispositivi sia i codici, si azzera dal terminale e si ricomincia dalla password:

```bash
cd worker
npx wrangler d1 execute sborrbot-db --remote --command "DELETE FROM passkeys; DELETE FROM recovery_codes; DELETE FROM sessions"
```
| **Preview URL** | Spente: userebbero database e secret di produzione |
| **Dipendenze** | `npm audit` in CI, Dependabot settimanale |

Trovato un buco? [`security.txt`](backoffice/public/.well-known/security.txt), e per favore niente issue pubbliche.

## Privacy e GDPR

Il bot delle bestemmie piu GDPR-consapevole del pianeta.

**Raccoglie**: ID utente Telegram, username pubblico, comando, orario, ID del gruppo. Per le risposte AI anche l'esito e i token consumati, mai il testo.

**Intelligenza artificiale**: il messaggio rivolto al bot passa da Cloudflare Workers AI per generare la risposta. Non viene salvato e non addestra modelli. Unica eccezione: finché il TG è acceso i messaggi del gruppo restano in D1 al massimo 24 ore.

| Comando | GDPR | Cosa fa |
|---------|------|---------|
| `/privacy` | Art. 13 | Informativa |
| `/mydata` | Art. 15 | Quanti comandi hai lanciato, primo e ultimo |
| `/deleteme` | Art. 17 | Cancella i tuoi log. Come se non fossi mai stato qui |

I log piu vecchi di **90 giorni** vengono purgati ogni notte alle 03:00 UTC (Art. 5.1.e).

## Mappa del repo

```
SborrBot/
├── worker/                  # il cervello
│   ├── src/
│   │   ├── index.ts         # webhook, cron, coda broadcast
│   │   ├── bot.ts           # dispatcher e reazioni
│   │   ├── patterns.ts      # regex dei trigger
│   │   ├── commands/        # slash, text, media, sticker, control
│   │   ├── middleware/      # gruppo attivo, log
│   │   ├── services/        # db, ai, telegram, storage, weather
│   │   └── utils/markdown.ts
│   ├── test/
│   └── wrangler.jsonc
├── backoffice/              # sito pubblico + pannello
│   ├── src/
│   │   ├── pages/           # landing, login, dashboard, content/, api/
│   │   ├── components/TryMe.astro
│   │   ├── layouts/Layout.astro
│   │   ├── middleware.ts    # auth guard e security header
│   │   └── lib/             # auth, query
│   └── wrangler.jsonc
├── migrations/              # schema e contenuti, vedi migrations/README.md
├── shared/types.ts
└── .github/                 # CI e Dependabot
```

## Setup

**Ti serve**: Node.js 22 aggiornato, un account Cloudflare (gratis, come il tuo valore), un bot da [@BotFather](https://t.me/BotFather), una chiave OpenWeatherMap.

```bash
git clone https://github.com/amargiovanni/SborrBot.git && cd SborrBot
npm ci                                   # e' un monorepo, basta questo
npx wrangler login
npx wrangler d1 create sborrbot-db       # metti il database_id nei due wrangler.jsonc
npx wrangler r2 bucket create sborrbot-media
npm run db:migrate:local
```

### Sviluppo locale

```bash
npm run dev:worker        # bot su http://localhost:8787
npm run dev:backoffice    # sito su http://localhost:4321
```

I secret in locale stanno in un file `.dev.vars` (ignorato da git) dentro `worker/` e `backoffice/`. Per Turnstile usa le [chiavi di test](https://developers.cloudflare.com/turnstile/troubleshooting/testing/). Per ricevere messaggi veri serve un tunnel:

```bash
cloudflared tunnel --url http://localhost:8787
curl -H "Authorization: Bearer TUO_BOT_SECRET" https://URL-DEL-TUNNEL/register
```

`/register` sposta il webhook: se usi il bot di produzione, poi registralo di nuovo.

## Deploy

```bash
# 1. secret del bot
cd worker
npx wrangler secret put BOT_TOKEN
npx wrangler secret put BOT_SECRET             # stringa casuale lunga
npx wrangler secret put OPENWEATHERMAP_API_KEY

# 2. secret del pannello
cd ../backoffice
npx wrangler secret put ADMIN_USERNAME
npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put TURNSTILE_SITE_KEY     # aggiungi l'hostname al widget
npx wrangler secret put TURNSTILE_SECRET_KEY

# 3. via
cd ..
npm run db:migrate:remote     # PRIMA del bot: il codice nuovo vuole lo schema nuovo
npm run deploy:worker
npm run deploy:backoffice

# 4. solo la prima volta
curl -H "Authorization: Bearer TUO_BOT_SECRET" \
  https://sborrbot-worker.TUOSUBDOMAIN.workers.dev/register
```

Il deploy e' **manuale**: fare merge non pubblica niente.

## Runbook: quando va tutto a puttane

| Sintomo | Guarda qui |
|---------|------------|
| Il bot non risponde | `npx wrangler tail sborrbot-worker`; webhook registrato? gruppo in pausa o bannato? |
| Il bot non fa l'AI | `/ai` nel gruppo, interruttore in Regole, quota del giorno nella pagina AI |
| Risponde solo agli slash | L'utente ha superato `rate_limit_per_minute` |
| `403` sul webhook | `BOT_SECRET` diverso da quello registrato: rifai `/register` |
| Login "non configurato" | Manca un secret del Worker `sborrbot` |
| "Troppi tentativi" | Aspetta un minuto, animale |
| Broadcast non parte | L'orario e' quello italiano. Poi controlla `broadcast_queue` |
| `npm install` muore con `edgesOut` | Bug di npm 10: `npx -y npm@11 install` |
| Il bot nuovo ha fatto casino | `npx wrangler rollback` dentro `worker/` |

## Testing e CI

Ti aspettavi spaghetti code scritto alle 3 di notte? Ciccati **78 test**.

| Suite | Quanti | Come |
|-------|--------|------|
| **Bot** | 69 | Dentro `workerd`, D1 vero con tutte le migrazioni applicate. Telegram finto, database no |
| **Pannello** | 9 | Security header su ogni risposta (redirect compresi) e login che fallisce come deve |

```bash
npm test                                   # tutte e due le suite
npm run build --workspace=backoffice
npm audit
```

Su ogni PR la CI fa typecheck, test, build e audit. `main` e' protetto: se e' rosso non mergi un cazzo.

## Numeri che contano

| Cosa | Quanto |
|------|--------|
| Comandi | 50+ |
| Frasi precaricate | 2500+ |
| Worker | 2 |
| Tabelle | 12 |
| Migrazioni | 27 file |
| Test | 78 |
| Consegne broadcast al minuto | 25 |
| Giorni di memoria dei log | 90 |
| Segni zodiacali | 12, tutti insultati equamente |
| Costo mensile | 0 € |

## Contribuire

Fork, branch, PR. La CI ti controlla: se rompi qualcosa lo sapranno tutti, quindi scrivi un test o preparati all'umiliazione pubblica. Contenuti nuovi: bulk import dal pannello. Comandi nuovi: segui il pattern in `worker/src/commands/text.ts`, e per i messaggi formattati usa `mdv2` o `templateToV2`. E piu facile che scopare.

---

## Disclaimer

SborrBot e un progetto di intrattenimento. Il bot e pensato per essere usato tra amici in chat private/di gruppo per fare cazzate e ridere. Non siamo responsabili se:

- Il tuo prete ti scomunica dopo aver letto le bestemmie
- Tua madre legge la chat e ti toglie il WiFi
- Qualcuno si offende per un insulto generato da un bot
- Telegram ti banna perche hai uploadato troppo porno
- La tua ragazza legge il profilo Tinder che il bot ti ha generato
- I Carabinieri bussano alla porta per le minacce (sono finte, giuro)
- Colleghi vedono l'esorcismo che hai fatto fare al capo
- Il tuo psicologo ti chiede perche il bot sa gia che vai in terapia

**Usalo con criterio.** O senza, chissenefotte.

---

## Licenza

MIT License — fai quello cazzo che vuoi. Vedi [LICENSE](LICENSE).

---

*Fatto con amore, bestemmie, 2500+ frasi di insulti, 78 test automatici e tanto caffe. Powered by Cloudflare Workers, D1 e R2. Infrastruttura enterprise al servizio della cazzata, con la CI che veglia sulle bestemmie.*
