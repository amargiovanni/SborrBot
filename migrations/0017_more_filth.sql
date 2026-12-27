-- Migration 0017: more phrases, plus twelve auto-triggers

INSERT OR IGNORE INTO categories (slug, name, type, description) VALUES
  ('anti-inter', 'Anti-Inter', 'text', 'Auto-trigger anti-inter'),
  ('lunedi', 'Lunedì', 'text', 'Auto-trigger lunedì'),
  ('venerdi', 'Venerdì', 'text', 'Auto-trigger venerdì'),
  ('lavoro', 'Lavoro', 'text', 'Auto-trigger lavoro'),
  ('soldi', 'Soldi', 'text', 'Auto-trigger soldi'),
  ('alcol', 'Alcol', 'text', 'Auto-trigger alcol'),
  ('calcetto', 'Calcetto', 'text', 'Auto-trigger calcetto'),
  ('sesso', 'Sesso', 'text', 'Auto-trigger sesso'),
  ('cesso', 'Cesso', 'text', 'Auto-trigger cesso'),
  ('traffico', 'Traffico', 'text', 'Auto-trigger traffico'),
  ('vegani', 'Vegani', 'text', 'Auto-trigger vegani'),
  ('fantacalcio', 'Fantacalcio', 'text', 'Auto-trigger fantacalcio');

INSERT INTO text_responses (category_id, content)
SELECT c.id, v.column1 FROM categories c, (VALUES
  ('{name}, il tuo fegato ha assunto un avvocato.'),
  ('Un''altra birra, {name}? Ormai nel sangue hai più luppolo che intelligenza.'),
  ('{name} regge l''alcol come un colabrodo regge il brodo.'),
  ('Spritz numero sette e {name} chiama l''ex piangendo, porcoddio che pena.'),
  ('{name}, da ubriaco sei uguale: solo che cadi.'),
  ('{name}, hai l''alito che scrosta le piastrelle.'),
  ('Il vino fa buon sangue, {name}. Il tuo ormai fa buona sangria.'),
  ('{name} dice "bevo solo un goccio". Il goccio aveva il rubinetto.'),
  ('Alcol test per {name}: l''etilometro ha bestemmiato e si è spento.'),
  ('{name}, stanotte abbraccerai il cesso come fosse il grande amore.'),
  ('Madonna che sbronza, {name} parla in sanscrito e insulta il lampione.'),
  ('{name}, domani giurerai "mai più". Stronzate, ci vediamo venerdì.'),
  ('La birra di {name} è l''unica bionda che gli dà retta.'),
  ('{name}, sei il motivo per cui il barista beve.'),
  ('Gin tonic per {name}: metà gin, metà tonic, tutta vergogna.'),
  ('{name}, il tuo ultimo brindisi lucido risale al battesimo.'),
  ('Cin cin {name}, al fegato che non c''è più, porco il vignaiolo.'),
  ('{name}, hai vomitato pure le cose mangiate alla comunione.')
) AS v WHERE c.slug = 'alcol';

INSERT INTO text_responses (category_id, content)
SELECT c.id, v.column1 FROM categories c, (VALUES
  ('{name}, interista di merda, avete vinto più bilanci truccati che dignità.'),
  ('Inter? {name}, ma vaffanculo tu, la curva e quel biscione di stocazzo.'),
  ('{name} tifa Inter: cento anni di storia e novanta passati a bestemmiare il mercoledì sera.'),
  ('Pazza Inter un cazzo, {name}. Pazzo sei tu che ancora ci spendi l''abbonamento.'),
  ('{name}, il nerazzurro ti sta bene: è il colore dei lividi che prendi in finale.'),
  ('Zitto {name}, voi il triplete lo raccontate pure ai nipoti perché dopo non è successo più un cazzo.'),
  ('{name}, l''Inter è come la tua vita sessuale: grandi annunci e poi crollo nel finale.'),
  ('Porcoddio un altro interista. {name}, mettiti in fila dal terapeuta.'),
  ('{name}, voi non avete tifosi, avete pazienti.'),
  ('Amala pure, {name}. Tanto lei ti tradisce a ogni primavera.'),
  ('{name}, hai la faccia di uno che dice "quest''anno è quello buono" da quando è nato.'),
  ('Interista riconosciuto: {name}, consegna la sciarpa e nessuno si farà male.'),
  ('{name}, il 5 maggio ti suona ancora come una bestemmia? Bene. Cinque maggio, cinque maggio, cinque maggio.'),
  ('L''Inter di {name} difende come un colabrodo ubriaco.'),
  ('{name}, tifare Inter è pagare per soffrire. Sei un masochista del cazzo.'),
  ('Il biscione di {name} è moscio pure lui.'),
  ('{name}, prima di parlare di calcio fatti vedere da uno bravo.'),
  ('Nerazzurro, {name}? Nero come il tuo umore e azzurro come le palle che ti ritrovi dopo il derby.'),
  ('{name}, la tua squadra ha più allenatori esonerati di te relazioni fallite.'),
  ('Forza Inter, dice {name}. Forza un cazzo, portatevi i fazzoletti.')
) AS v WHERE c.slug = 'anti-inter';

INSERT INTO text_responses (category_id, content)
SELECT c.id, v.column1 FROM categories c, (VALUES
  ('Porcoddio.'),
  ('Porco dio e tutti i santi in colonna.'),
  ('Dio cane, e il guinzaglio pure.'),
  ('Madonna ladra con scasso e destrezza.'),
  ('Dio boia in smart working.'),
  ('Porca madonna puttana eva, che combinazione.'),
  ('Dio porco con la delega al commercialista.'),
  ('Dio bestia senza museruola.'),
  ('Madonna zoccola a rate, tasso zero.'),
  ('Cristo in croce e pure in doppia fila.'),
  ('Porco il clero, il vescovo e il chierichetto in ferie.'),
  ('Dio serpente con la muta sporca.'),
  ('Dio maiale all''autogrill alle tre di notte.'),
  ('Madonna troia in offerta tre per due.'),
  ('Porcoddio e anche il suo commercialista.'),
  ('Dio cane randagio senza microchip.'),
  ('Mannaggia a Cristo e a chi gli ha venduto i chiodi.'),
  ('San Culo vergine e martire, ora pro nobis un cazzo.'),
  ('Dio stracane ribaltabile.'),
  ('Madonna impestata con diritto di recesso.'),
  ('Dio ladro, mi hai fregato pure il parcheggio.'),
  ('Porca di quella madonna vacca pezzata.'),
  ('Dio lupo mannaro a luna piena.'),
  ('Cristo santo di un Cristo ribaltato.'),
  ('Dio bubù, quello cattivo.'),
  ('Porco Giuda e tutti gli apostoli in trasferta.'),
  ('Madonnina del Duomo, scendi che dobbiamo parlare, porca te.'),
  ('Dio gallo alle cinque di mattina.'),
  ('Porcoddio in stereo e in dolby surround.'),
  ('Dio canaglia con l''aggravante.'),
  ('Madonna maiala col resto di due euro.'),
  ('Dio campanaro stonato.'),
  ('Sacramento ostia e tabernacolo a pedali.'),
  ('Ostia consacrata scaduta da marzo.'),
  ('Porco il Vaticano e il suo IBAN.'),
  ('Dio cinghiale in tangenziale.'),
  ('Diocane, diolupo, diovolpe: tutto lo zoo.'),
  ('Madonna sbilenca su tacco dodici.'),
  ('Gesù Giuseppe Maria e il bue che bestemmia.'),
  ('Dio pizzardone con la paletta.'),
  ('Porco il presepe, statuina per statuina.'),
  ('Dio porco in lingua originale con sottotitoli.'),
  ('Cristo d''un dio con la marmitta bucata.'),
  ('Madonna di Loreto in volo senza cinture, porca lei.'),
  ('Dio fauno, per chi vuole fare l''educato e non ci riesce.'),
  ('Orcoddio, variante da pranzo di famiglia.'),
  ('Dio ciclista contromano sulle strisce.'),
  ('Porcamadonna a voce piena, che i vicini sentano.'),
  ('Dio truffatore da televendita.'),
  ('San Gennaro, stavolta il sangue lo sciogli a calci, porco dio.')
) AS v WHERE c.slug = 'bestemmie';

INSERT INTO text_responses (category_id, content)
SELECT c.id, v.column1 FROM categories c, (VALUES
  ('Dio sgualcito, santo stropicciato, madonna da stirare.'),
  ('Porco dio a chilometro zero, biologico e senza conservanti.'),
  ('Dio bono un cazzo, dio pessimo.'),
  ('Madonna incoronata regina delle zoccole.'),
  ('Ventiquattro santi in fila e uno schiaffo a testa, porcoddio.'),
  ('Dio ferroviere con quaranta minuti di ritardo.'),
  ('Porco il paradiso e chi ci ha la seconda casa.'),
  ('Dio cane e dio gatto che litigano in cortile.'),
  ('Cristo redentore di buoni pasto.'),
  ('Dio merda, detto con sentimento e mano sul cuore.')
) AS v WHERE c.slug = 'bestemmie';

INSERT INTO text_responses (category_id, content)
SELECT c.id, v.column1 FROM categories c, (VALUES
  ('{name}, a calcetto corri come un frigo senza rotelle.'),
  ('Calcetto stasera? {name} porta le ginocchia di un ottantenne e l''ego di Totti.'),
  ('{name}, hai i piedi così storti che passi la palla al bar.'),
  ('Porcoddio {name}, la porta è quella grande con la rete, non il parcheggio.'),
  ('{name} dopo sette minuti: viola, piegato e con la madonna in bocca.'),
  ('{name}, il tuo ruolo naturale è quello che paga il campo.'),
  ('"Sto in porta", dice {name}, e prende gol pure dal vento.'),
  ('{name}, hai la maglia del 10 e le prestazioni di un cono stradale.'),
  ('Stasera {name} si rompe il crociato guardando il pallone.'),
  ('{name}, scivolata alla tua età? Chiama il 118 prima, coglione.'),
  ('A calcetto {name} serve: in nove non si gioca. Solo per quello.'),
  ('{name}, hai sbagliato un gol che segnava mia zia col deambulatore.'),
  ('Dribbling di {name}: si è saltato da solo ed è caduto, dio pallone.'),
  ('{name}, la doccia dopo la partita è l''unica cosa che hai sudato davvero.'),
  ('Terzo tempo: l''unico in cui {name} è titolare.'),
  ('{name}, urli "passala!" per poi regalarla agli avversari, stronzo generoso.')
) AS v WHERE c.slug = 'calcetto';

INSERT INTO text_responses (category_id, content)
SELECT c.id, v.column1 FROM categories c, (VALUES
  ('{name}, dal cesso non si esce finché non hai finito pure il feed, eh porco.'),
  ('{name} ha cagato. Evacuate il palazzo.'),
  ('Porcoddio {name}, quella non era una scoreggia, era un comunicato stampa.'),
  ('{name}, l''ARPA ha transennato il tuo bagno.'),
  ('Diarrea per {name}: finalmente qualcosa che gli riesce veloce.'),
  ('{name} è l''unico che si siede sul cesso e si alza laureato.'),
  ('{name}, apri la finestra, dio gabinetto, sta morendo il gatto.'),
  ('La cacca di {name} ha il suo codice fiscale.'),
  ('{name}, sei un cesso: non è una metafora, è il catasto.'),
  ('Carta finita? {name}, ora sono cazzi tuoi e dei tuoi calzini.'),
  ('{name}, caghi in ufficio per farti pagare. Imprenditore della merda.'),
  ('Il water di {name} ha chiesto il trasferimento in un autogrill.'),
  ('{name}, quaranta minuti in bagno: o stai male o hai il livello nuovo.'),
  ('Madonna santa {name}, cosa cazzo hai mangiato, un cimitero?'),
  ('{name} scoreggia e poi guarda il collega. Vigliacco del culo.'),
  ('Spurgo in arrivo a casa di {name}, i vicini hanno fatto la colletta.')
) AS v WHERE c.slug = 'cesso';

INSERT INTO text_responses (category_id, content)
SELECT c.id, v.column1 FROM categories c, (VALUES
  ('{name}, la tua rosa al fantacalcio sembra la corsia di ortopedia.'),
  ('{name} ha speso 300 crediti per uno che sta in panchina. Genio del cazzo.'),
  ('Porcoddio {name}, hai lasciato la tripletta in panchina di nuovo.'),
  ('{name}, all''asta rilanci come un ubriaco al casinò.'),
  ('Ultimo posto confermato per {name}, la lega ringrazia per la quota.'),
  ('{name}, il tuo portiere prende più malus che aria.'),
  ('{name} studia le probabili formazioni più della sua busta paga, e male entrambe.'),
  ('Autogol, rosso e rigore sbagliato: la santissima trinità di {name}, mannaggia la madonna.'),
  ('{name}, il tuo scambio proposto è circonvenzione, ma sei tu la vittima.'),
  ('{name}, a fantacalcio perdi pure contro chi non mette la formazione.'),
  ('"Quest''anno vinco io", dice {name}, con quattro difensori del Lecce in attacco.'),
  ('Modificatore difesa di {name}: meno bestemmia.'),
  ('{name}, hai comprato l''infortunato cronico. Di nuovo. Stronzo recidivo.'),
  ('6 politico per la tua intelligenza, {name}, e sei pure fortunato.')
) AS v WHERE c.slug = 'fantacalcio';

INSERT INTO text_responses (category_id, content)
SELECT c.id, v.column1 FROM categories c, (VALUES
  ('{name}, porcoddio, sei la prova che anche Dio consegna senza testare.'),
  ('{name} è il motivo per cui le bestemmie hanno più di una sillaba.'),
  ('{name}, hai il cervello in affitto ed è pure sfitto.'),
  ('{name}, sei utile come un culo senza buco.'),
  ('{name}, se la merda avesse un portavoce manderebbe te a casa.'),
  ('{name}, hai la faccia come il culo, ma il culo si offende.'),
  ('{name}, il giorno che pensi ti viene l''ernia.'),
  ('{name}, sei così coglione che i coglioni hanno chiesto di cambiare nome.'),
  ('{name}, tua madre ti ha visto e ha chiesto lo scontrino per il reso.'),
  ('{name}, non sei brutto: sei una bestemmia con le gambe.'),
  ('{name}, sei l''aggiornamento di Windows delle persone: arrivi quando non servi e blocchi tutto.'),
  ('{name}, parli e il QI della stanza si butta dalla finestra.'),
  ('{name}, sei un peto in ascensore con la carta d''identità.'),
  ('{name}, a te non si augura niente: fai già tutto da solo, porco il destino.'),
  ('{name}, hai meno spina dorsale di un budino.'),
  ('{name}, sei il fondo del barile dopo che hanno raschiato.'),
  ('{name}, il tuo neurone ha chiesto la cassa integrazione.'),
  ('{name}, sei una gastrite che cammina.'),
  ('{name}, madonna che testa di cazzo, omologata e col bollino.'),
  ('{name}, ti hanno fatto con gli avanzi, e gli avanzi erano andati a male.'),
  ('{name}, sei lungo da sopportare e corto di comprendonio.'),
  ('{name}, l''unica cosa brillante che hai è la fronte unta.'),
  ('{name}, sei il "rispondi a tutti" fatto persona.'),
  ('{name}, hai il fascino di un cassonetto ad agosto.'),
  ('{name}, sei così noioso che il sonnifero ti usa per dormire.'),
  ('{name}, chi ti conosce ti evita, chi non ti conosce è solo fortunato.'),
  ('{name}, pezzo di merda artigianale, lavorato a mano.'),
  ('{name}, se l''ignoranza fosse petrolio saresti l''Arabia Saudita.'),
  ('{name}, hai la personalità di un modulo F24.'),
  ('{name}, porco il giorno che hai imparato a scrivere in chat.'),
  ('{name}, sei il rutto finale di una giornata di merda.'),
  ('{name}, ti sopportiamo per la legge sulla raccolta differenziata.'),
  ('{name}, hai più scuse che capelli, e non che ci voglia molto.'),
  ('{name}, sei il Comic Sans dell''umanità.'),
  ('{name}, il tuo specchio bestemmia ogni mattina.'),
  ('{name}, coglione sì, ma con una costanza che commuove.'),
  ('{name}, sei un errore 404 con la pancia.'),
  ('{name}, dio ti ha guardato, ha detto "vabbè" e ha staccato.'),
  ('{name}, sei la sorpresa nell''uovo di Pasqua che nessuno vuole montare.'),
  ('{name}, hai rotto il cazzo in anticipo sui prossimi tre anni.')
) AS v WHERE c.slug = 'insulti';

INSERT INTO text_responses (category_id, content)
SELECT c.id, v.column1 FROM categories c, (VALUES
  ('{name}, tu al lavoro sei come la stampante: occupi spazio e ti blocchi.'),
  ('Il capo di {name} ha chiesto un risultato. {name} ha risposto con una riunione, porcoddio.'),
  ('{name}, se ti pagassero per quello che fai dovresti restituire soldi.'),
  ('Ufficio? {name} ci va per cagare in orario retribuito.'),
  ('{name}, la tua produttività è una leggenda: nessuno l''ha mai vista.'),
  ('Riunione! Il posto dove {name} dice "allineiamoci" e non succede un cazzo.'),
  ('{name}, il tuo CV dice "problem solver". Il tuo capo dice "problema".'),
  ('Lavori troppo, {name}? Ma va'', porco mondo, hai il solitario aperto.'),
  ('{name}, sei così indispensabile che se manchi un mese se ne accorge solo la macchinetta del caffè.'),
  ('Il capo è uno stronzo, ma {name}, anche tu con quelle mail alle 17:59.'),
  ('{name}, straordinari non pagati: la tua fantasia sadomaso preferita.'),
  ('"Ci sentiamo per una call veloce", dice {name}, e muore il pomeriggio di sei persone.'),
  ('{name}, il tuo lavoro lo farebbe meglio un piccione con la partita IVA.'),
  ('Madonna che ufficio di merda, e {name} è il pezzo forte.'),
  ('{name}, il badge ti riconosce. La tua competenza no.'),
  ('Ferie approvate per {name}: l''azienda festeggia più di lui.'),
  ('{name}, hai messo "urgente" nell''oggetto. Urgente è farti licenziare.'),
  ('Colleghi di {name}, un minuto di silenzio e una bestemmia di solidarietà.'),
  ('{name}, sei in smart working: smart no, working nemmeno.'),
  ('Il capo di {name} lo stima tantissimo. No, scherzo, cazzo ridi.')
) AS v WHERE c.slug = 'lavoro';

INSERT INTO text_responses (category_id, content)
SELECT c.id, v.column1 FROM categories c, (VALUES
  ('Lunedì. {name}, anche Dio oggi non risponde al telefono, porco lui.'),
  ('{name}, il lunedì ti odia personalmente e ha ragione.'),
  ('Porcoddio è lunedì e {name} respira ancora. Settimana iniziata male due volte.'),
  ('Il lunedì di {name}: sveglia, bestemmia, caffè, bestemmia, lavoro, rissa.'),
  ('{name}, hai la faccia di un lunedì che ha dormito in macchina.'),
  ('Coraggio {name}, mancano solo cinque giorni di merda al venerdì.'),
  ('Lunedì mattina e {name} già rompe il cazzo. Record stagionale.'),
  ('{name}, il lunedì è Dio che ti dice: ricordati che sei povero.'),
  ('Chi ha inventato il lunedì merita {name} come collega.'),
  ('{name}, oggi vali quanto una riunione alle otto e mezza: zero, e fai pure incazzare.'),
  ('Madonna ladra, lunedì. {name}, torna sotto le coperte e non fare danni.'),
  ('{name}, il tuo lunedì è iniziato venerdì sera e non è mai finito.'),
  ('Buon lunedì un cazzo, {name}.'),
  ('Il lunedì di {name} ha già chiesto il trasferimento.'),
  ('{name}, il weekend è morto. Smettila di scuoterlo, porco il clero.'),
  ('Lunedì: il giorno in cui {name} scopre di nuovo di non essere ricco.'),
  ('{name}, se il lunedì avesse una faccia sarebbe la tua, per questo lo prendono tutti a schiaffi.'),
  ('Sveglia {name}, c''è da fingere produttività per otto ore, porca puttana.'),
  ('{name}, oggi anche il caffè si è rifiutato di collaborare.'),
  ('Lunedì, dio calendario. {name}, resisti o muori di noia come al solito.')
) AS v WHERE c.slug = 'lunedi';

INSERT INTO text_responses (category_id, content)
SELECT c.id, v.column1 FROM categories c, (VALUES
  ('{name}, ti infilo il telecomando dove non prende il segnale.'),
  ('{name}, ti iscrivo a tutte le newsletter di materassi, porcoddio.'),
  ('{name}, ti nascondo una sardina in macchina ad agosto.'),
  ('{name}, ti metto nel gruppo dei genitori dell''asilo e butto la chiave.'),
  ('{name}, ti cambio il wifi in "cazzivostri" e non ti dico la password.'),
  ('{name}, ti faccio chiamare da un call center ogni volta che ti siedi sul cesso.'),
  ('{name}, ti attacco i Lego in ciabatta, uno per tallone.'),
  ('{name}, ti mando tua zia a parlare di quando ti sistemi.'),
  ('{name}, ti sostituisco lo shampoo con la maionese, dio condimento.'),
  ('{name}, ti do una ciabattata che ti resetta alle impostazioni di fabbrica.'),
  ('{name}, ti registro la sveglia con la mia voce che bestemmia.'),
  ('{name}, ti faccio assaggiare la carbonara con la panna fino al pentimento.'),
  ('{name}, ti lascio un vocale di undici minuti, figlio di un cane.'),
  ('{name}, ti metto l''ananas sulla pizza e ti guardo piangere.'),
  ('{name}, ti spiego il fantacalcio di mio cugino per tutto il viaggio.'),
  ('{name}, ti lego alla sedia e ti faccio le slide del capo.'),
  ('{name}, ti cucio le mutande al contrario, porca la sartoria.'),
  ('{name}, ti presto i soldi solo per poterteli chiedere ogni mattina.'),
  ('{name}, ti pianto un gong accanto al cuscino.'),
  ('{name}, ti mando a fare la fila alle poste il primo del mese.')
) AS v WHERE c.slug = 'minacce';

INSERT INTO text_responses (category_id, content)
SELECT c.id, v.column1 FROM categories c, (VALUES
  ('{name} parla di sesso: è come un vegano che recensisce la porchetta.'),
  ('{name}, l''ultima volta che hai scopato c''era la lira.'),
  ('Scopare? {name}, al massimo per terra, e pure male.'),
  ('{name}, la tua mano destra chiede il divorzio.'),
  ('Porcoddio {name}, hai fatto più preliminari con il modulo delle tasse.'),
  ('{name}, a letto duri quanto uno spot: e ci metti pure meno impegno.'),
  ('La vita sessuale di {name} è stata archiviata per mancanza di prove.'),
  ('{name}, il preservativo nel portafoglio ormai ha diritto alla pensione.'),
  ('{name} si vanta di trombare. Il materasso smentisce categoricamente.'),
  ('{name}, l''unico che ti si fa è il commercialista.'),
  ('Sesso selvaggio per {name}: stasera niente calzini. Che animale.'),
  ('{name}, hai il sex appeal di una ciabatta ortopedica.'),
  ('"Faccio faville", dice {name}. Sì, col fornello, porca madonna.'),
  ('{name}, su Tinder ti scartano pure i bot.'),
  ('La tua posizione preferita, {name}? In attesa.'),
  ('{name}, il tuo ultimo orgasmo è stato trovare parcheggio.'),
  ('{name}, l''astinenza ti ha fatto venire la faccia da bestemmia permanente.'),
  ('Madonna che stallone, {name}: stallone da fermo, in stalla, a dormire.')
) AS v WHERE c.slug = 'sesso';

INSERT INTO text_responses (category_id, content)
SELECT c.id, v.column1 FROM categories c, (VALUES
  ('{name}, il tuo conto corrente fa eco, porcoddio.'),
  ('Soldi? {name} li vede solo in foto e pure sfocati.'),
  ('{name}, lo stipendio ti dura meno di un''erezione.'),
  ('Arriva la bolletta e {name} scopre la religione, tutta in una volta e tutta in negativo.'),
  ('{name}, sei così povero che il bancomat ti chiede se stai bene.'),
  ('Il mutuo di {name} finirà poco dopo il sole.'),
  ('{name}, paghi il caffè o facciamo la solita pantomima del portafoglio dimenticato, stronzo?'),
  ('Stipendio accreditato a {name}: dieci minuti di felicità, poi l''affitto lo incula.'),
  ('{name}, la tua carta di credito ha chiesto asilo politico.'),
  ('Vuoi diventare ricco, {name}? Comincia a non essere te.'),
  ('{name} investe in criptovalute come un coglione: compra sul massimo e piange sul minimo.'),
  ('{name}, gli unici zeri che hai sono quelli dopo la virgola.'),
  ('Madonna ladra quanto costa tutto, e {name} guadagna come un palo della luce.'),
  ('{name}, l''Agenzia delle Entrate ti pensa. Almeno qualcuno.'),
  ('Il tuo ISEE, {name}, fa commuovere anche gli usurai.'),
  ('{name}, sei a fine mese dal giorno quattro.'),
  ('{name}, chiedi un aumento. Così il capo ha finalmente qualcosa da ridere.'),
  ('Con i soldi di {name} ci compri mezza zigulì, cazzo.'),
  ('{name}, il salvadanaio l''hai rotto tre volte: ormai denuncia.'),
  ('Bonifico da {name}? Fantascienza, porco il creato.')
) AS v WHERE c.slug = 'soldi';

INSERT INTO text_responses (category_id, content)
SELECT c.id, v.column1 FROM categories c, (VALUES
  ('{name} nel traffico bestemmia in dodici lingue e ne inventa tre.'),
  ('Porcoddio, {name}, la freccia! È quella levetta del cazzo!'),
  ('{name}, parcheggi come se la macchina ti stesse sul culo.'),
  ('Autovelox 1, {name} 0, portafoglio deceduto.'),
  ('{name}, sei tu il traffico. Tu e quella scatoletta di merda.'),
  ('{name} in coda in autostrada: tre ore di madonne e una bottiglia per pisciare.'),
  ('{name}, hai preso la patente con i punti del supermercato?'),
  ('Multa per {name}. Il vigile ha pianto di gioia.'),
  ('{name}, rotonda: si gira, non si medita, dio svincolo.'),
  ('Il parcheggio di {name} occupa due posti e mezzo marciapiede. Stronzo.'),
  ('{name}, clacson a mano aperta e cervello a mano chiusa.'),
  ('{name}, il tuo navigatore ha rinunciato e bestemmia da solo.'),
  ('Traffico, {name}? Esci prima, coglione, lo sanno pure i semafori.'),
  ('{name}, la tua auto ha più bozzi della tua autostima.'),
  ('Madonna del casello, {name} ha di nuovo sbagliato corsia al Telepass.'),
  ('{name}, guidi come uno che ha appena rubato la macchina alla nonna, e la nonna guidava meglio.')
) AS v WHERE c.slug = 'traffico';

INSERT INTO text_responses (category_id, content)
SELECT c.id, v.column1 FROM categories c, (VALUES
  ('{name}, il tofu non sa di niente, proprio come te.'),
  ('Vegano {name}? Lo sappiamo, l''hai detto quattro volte in un minuto, porcoddio.'),
  ('{name}, il seitan è il modo in cui il grano si vendica.'),
  ('{name} bruca il prato del vicino e la chiama cucina consapevole.'),
  ('{name}, quell''hamburger di ceci ha la consistenza di una bestemmia asciutta.'),
  ('{name} è vegetariano ma la carne la guarda come l''ex.'),
  ('Porco dio il tempeh. {name}, sembra un parquet ammuffito.'),
  ('{name}, hai salvato una gallina e ammazzato la cena di tutti.'),
  ('Insalata per {name}: che festa del cazzo.'),
  ('{name}, se le piante urlassero saresti un serial killer.'),
  ('"Sa di carne!" dice {name}. No, sa di cartone che ha sofferto.'),
  ('{name}, il tuo latte d''avena costa più del mio vino, coglione.'),
  ('Grigliata: {name} porta una zucchina e pretende rispetto.'),
  ('{name}, di notte sogni il salame, confessa, ipocrita del cazzo.')
) AS v WHERE c.slug = 'vegani';

INSERT INTO text_responses (category_id, content)
SELECT c.id, v.column1 FROM categories c, (VALUES
  ('Venerdì, porcoddio! {name}, stacca e vai a fare schifo altrove.'),
  ('{name}, weekend in arrivo: preparati a non fare un cazzo con grande impegno.'),
  ('Venerdì sera e {name} ha come programma il divano e la vergogna.'),
  ('{name}, il venerdì è bello per tutti tranne per chi deve uscire con te.'),
  ('Alleluia e madonna santissima, è venerdì. {name} paga il primo giro.'),
  ('{name} dice "stasera spacco tutto" e alle 22:30 russa come un tir in salita.'),
  ('Weekend di {name}: lavatrice, spesa, rimorso. Che rockstar di merda.'),
  ('È venerdì, {name}. Lo senti? È il fegato che scrive il testamento.'),
  ('{name}, il tuo sabato sera ha l''energia di una sala d''attesa dell''INPS.'),
  ('Venerdì! Persino {name} oggi sembra quasi sopportabile. Quasi, cazzo.'),
  ('{name}, se esci stasera ricordati le mutande e la dignità. Almeno una delle due.'),
  ('Il weekend di {name} finisce sempre con un kebab e una bestemmia.'),
  ('{name}, programmi per il weekend? Mentire lunedì su quanto ti sei divertito.'),
  ('Venerdì, figli di puttana: {name} apre le danze e chiude il bar.'),
  ('{name}, hai 48 ore per rovinarti. Conoscendoti ne bastano 3.'),
  ('Buon weekend {name}, e che dio ti perdoni perché il tuo stomaco no.')
) AS v WHERE c.slug = 'venerdi';
