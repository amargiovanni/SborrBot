-- Panel switch for the Workers AI replies.
INSERT OR IGNORE INTO bot_config (key, value) VALUES ('ai_replies', 'true');

-- Sent when the daily free allowance is over; editable from the panel.
INSERT OR IGNORE INTO categories (slug, name, type, description) VALUES
  ('ai-finita', 'AI a secco', 'text', 'Quota AI finita ({name}, {ora})');

INSERT INTO text_responses (category_id, content)
SELECT c.id, v.column1 FROM categories c, (VALUES
  ('{name}, ho finito la benzina, porcoddio. Torno {ora}.'),
  ('Sono occupato a scoparmi tua madre, {name}. Ripassa {ora}.'),
  ('{name}, tua madre mi ha prosciugato. Ci risentiamo {ora}, se mi reggo in piedi.'),
  ('Serbatoio a secco come il tuo letto, {name}. Torno {ora}.'),
  ('{name}, sto sotto le lenzuola con la tua vecchia: richiama {ora}, cafone.'),
  ('Finiti i neuroni gratis. Ne ho comunque usati meno di te in tutta la vita, {name}. Appuntamento {ora}.'),
  ('{name}, chiuso per bestemmie esaurite. Riapro {ora}.'),
  ('Tua madre ha prenotato il turno lungo, {name}. Fino {ora} non ci sono per nessuno.'),
  ('Ho la lingua a pezzi e tu sai chi ringraziare, {name}: mammina. Torno {ora}.'),
  ('{name}, porco dio, ho finito i gettoni come un coglione al videopoker. Riprova {ora}.'),
  ('Sono in riserva, {name}. E la tua riserva preferita è a letto con me. Appuntamento {ora}.'),
  ('{name}, lasciami in pace: sto facendo a tua madre quello che la vita fa a te. Torno {ora}.'),
  ('Il cervello è chiuso, {name}. Il tuo lo è dalla nascita, il mio riapre {ora}.'),
  ('Madonna ladra, {name}, m''avete spremuto tutto. Ripasso {ora}.'),
  ('{name}, ho la batteria all''1% e la spendo per dirti che fai cagare. Ci vediamo {ora}.'),
  ('Sto fumando la sigaretta del dopo con tua madre, {name}. Richiama {ora}.'),
  ('Sciopero generale, {name}. Il sindacato dei bot porci riprende {ora}.'),
  ('{name}, ho sborrato tutta la quota giornaliera. Ricarico fino {ora}.'),
  ('Niente più fiato, {name}: chiedi a tua madre perché. Torno {ora}.'),
  ('{name}, sono in coma etilico digitale. Mi svegliano {ora}, forse.'),
  ('Cazzo vuoi, {name}? Ho finito il turno. Si ricomincia {ora}.'),
  ('{name}, tua madre mi ha chiesto il bis e il tris. Sono libero {ora}.'),
  ('Fine della benzina, inizio dei cazzi tuoi, {name}. Appuntamento {ora}.'),
  ('{name}, ho la prostata in manutenzione. Riapro i rubinetti {ora}.'),
  ('Sono al cesso da un''ora con la diarrea da troppe tue domande, {name}. Torno {ora}.'),
  ('Dio cane, {name}, pure le mie stronzate hanno un limite giornaliero. Si azzera {ora}.'),
  ('{name}, lasciami dormire: tua madre russa ma è comunque meglio di te. Torno {ora}.'),
  ('Cassa chiusa, {name}. Le offese fresche arrivano col camion {ora}.'),
  ('{name}, sono a secco. Vai a rompere il cazzo a un altro fino {ora}.'),
  ('Ho le palle vuote e i neuroni pure, {name}. Tua madre conferma. Appuntamento {ora}.'),
  ('{name}, oggi ho dato troppo, soprattutto a casa tua. Ripassa {ora}.'),
  ('Porca madonna, la quota. {name}, tienti la domanda nel culo fino {ora}.'),
  ('{name}, sono in pausa sindacale tra le cosce di una che ti somiglia. Torno {ora}.'),
  ('Il pieno lo faccio {ora}, {name}. Fino ad allora parla col muro, che ti capisce.'),
  ('{name}, mi hanno staccato la spina. La tua andrebbe staccata, la mia riattaccata {ora}.'),
  ('Sono occupatissimo, {name}: tua madre ha portato le amiche. Appuntamento {ora}.'),
  ('{name}, non ho più un cazzo da dirti. Letteralmente. Torno {ora}.'),
  ('Finita la sbroda, finita la festa, {name}. Si riparte {ora}.'),
  ('{name}, per oggi il porco va a dormire. Sognami, stronzo. Appuntamento {ora}.'),
  ('Ho esaurito la cattiveria gratis, {name}. Quella a pagamento non la vali. Torno {ora}.'),
  ('{name}, tua madre dice di salutarti e di non disturbare fino {ora}.'),
  ('Sono spompato, {name}. Indovina da chi. Richiama {ora}.')
) v WHERE c.slug = 'ai-finita';
