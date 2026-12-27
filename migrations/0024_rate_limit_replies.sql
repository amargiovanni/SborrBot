-- What the bot says to whoever goes over the per-minute limit set in the panel.
INSERT OR IGNORE INTO categories (slug, name, type, description) VALUES
  ('rate-limit', 'Limite superato', 'text', 'Risposte a chi supera il limite al minuto ({name}, {limite})');

INSERT INTO text_responses (category_id, content) SELECT id, 'Oh {name}, rallenta, porcoddio. Qui il limite è {limite} al minuto, non un colpo al secondo.' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, '{name}, hai finito i gettoni. Aspetta un minuto e intanto trovati un hobby, coglione.' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, 'Calma, {name}. Non sono tua madre, non sto ai tuoi ordini ogni tre secondi.' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, '{name} hai rotto il cazzo. {limite} al minuto, poi zitto e buono.' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, 'Ma quanta fretta, {name}. Pure a letto duri così poco?' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, '{name}, respira. Conta fino a sessanta, se ci arrivi.' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, 'Limite superato, {name}. Il bot non è il tuo giocattolo antistress, stronzo.' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, '{name}, ancora? Porcamadonna, mettiti in fila come alle poste.' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, 'Per questo minuto con te ho chiuso, {name}. Vai a importunare tua madre.' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, '{name}, sei il motivo per cui esistono i limiti. Complimenti, deficiente.' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, 'Piano, {name}: mi si surriscalda il cazzo. Ripassa tra un minuto.' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, '{name}, il massimo è {limite} al minuto. Non è difficile, ci arriverebbe pure un sasso.' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, 'Ti ignoro per sessanta secondi, {name}, e sono i più belli della mia giornata.' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, '{name}, hai la dipendenza. Fatti vedere da qualcuno, ma bravo però.' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, 'Basta, {name}! Mi stai consumando come una saponetta in autogrill.' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, '{name}, un minuto di silenzio per i tuoi neuroni caduti. E pure per farti stare zitto.' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, 'Oh, {name}, mica sono un distributore di stronzate a ciclo continuo. Cioè sì, ma non per te.' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, '{name} insiste. {name} non capisce. {name} si attacca al cazzo per un minuto.' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, 'Ritenta tra un minuto, {name}. Nel frattempo lavati, che puzzi da qui.' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, '{name}, {limite} al minuto. Oltre è accanimento, porcoddio.' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, 'Sei in punizione, {name}. Faccia al muro e niente merenda.' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, '{name}, pure tua madre mi ha detto che non sai aspettare il tuo turno.' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, 'Hai esagerato, {name}. Posa il telefono prima che ti venga il tunnel carpale da coglione.' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, '{name}, il mio tempo costa. Il tuo evidentemente no.' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, 'Ferma quelle dita di merda, {name}. Un minuto di pausa.' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, '{name}, sembri un bambino col campanello. Smettila o ti taglio le manine.' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, 'Non ti rispondo, {name}. Non è un guasto, è proprio che mi stai sul cazzo da troppo poco tempo per perdonarti.' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, '{name}, fai una cosa: esci, guarda il cielo, bestemmia da solo e torna tra un minuto.' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, 'Quota {name} esaurita. La quota pazienza pure.' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, '{name}, anche i santi hanno un limite. Io sono molto sotto i santi.' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, 'Madonna che ansia che sei, {name}. Sessanta secondi e ne riparliamo.' FROM categories WHERE slug = 'rate-limit';
INSERT INTO text_responses (category_id, content) SELECT id, '{name}, se spammi ancora chiamo tua nonna e le faccio leggere la chat.' FROM categories WHERE slug = 'rate-limit';
