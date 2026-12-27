// Invents pictures for the photo categories and parks them for the admin to
// approve. Nothing reaches a chat until it is accepted in the panel. No real
// people and nothing sexual: every subject below is food, animals, cartoon
// monsters or wrecked rooms.
import { Env } from '../types';
import { getBotSettings } from './db';
import { logAiUsage } from './group-ai';

export const IMAGE_MODEL = '@cf/black-forest-labs/flux-2-klein-4b';
// One megapixel on this model, from the Workers AI price list.
const IMAGE_NEURONS = 104.2;
const MAX_PENDING = 200;

const STYLES = [
  'amateur flash photo, 2004 compact camera, harsh flash, cursed image',
  'blurry late night phone photo, bad lighting, cursed image',
  'dramatic baroque oil painting, chiaroscuro',
  'grainy 1980s Italian family album snapshot without people',
  'ultra realistic studio photograph, absurdly serious',
];

export const THEMES: Record<string, { subjects: string[]; scenes: string[]; captions: string[] }> = {
  degrado: {
    subjects: ['a mannequin head wearing a shower cap', 'a sofa rotting with a traffic cone on it', 'a rubber chicken in a wheelchair', 'a plastic garden gnome with a cigarette', 'a microwave full of spaghetti and socks', 'a shopping cart dressed as a king'],
    scenes: ['in a flooded basement', 'in an abandoned petrol station', 'on a filthy stairwell', 'in the middle of a roundabout at night', 'inside a phone booth'],
    captions: ['Casa tua, praticamente.', 'Il tuo curriculum in una foto.', 'Porcoddio che degrado.', 'Tua madre ha arredato.', 'Qui ci hai perso la dignità.', 'Patrimonio UNESCO della merda.'],
  },
  'cibo-criminale': {
    subjects: ['a lasagna served inside a toilet bowl', 'a pizza topped with gummy worms and sardines', 'a carbonara drowned in ketchup and whipped cream', 'a giant meatball with candles like a birthday cake', 'a jelly mold containing a whole fish', 'spaghetti served in a dirty sneaker'],
    scenes: ['on a wedding banquet table', 'on a plastic picnic table', 'in a school canteen tray', 'on a car bonnet', 'on a silver platter'],
    captions: ['La cena che ti meriti.', 'Chef, ma vaffanculo.', 'Ricetta della nonna, quella pazza.', 'Mangia e zitto, stronzo.', 'Denunciato dai NAS.', 'Meglio digiunare, porcoddio.'],
  },
  'animali-stronzi': {
    subjects: ['a drunk-looking pigeon wearing a tiny gold chain', 'a smug obese cat with sunglasses', 'a furious goose holding a kitchen ladle', 'a raccoon in a cheap suit eating from a bin', 'a llama spitting with contempt', 'a seagull stealing a whole sandwich'],
    scenes: ['on a bar counter among empty bottles', 'at a post office queue', 'on top of a ruined dinner table', 'behind a desk full of papers', 'in a supermarket aisle'],
    captions: ['Tu, ma con più stile.', 'Ti giudica. E fa bene.', 'Il tuo nuovo capo, coglione.', 'Più dignitoso di te.', 'Ti ha già cagato sulla macchina.', 'Il vero padrone di casa.'],
  },
  demoni: {
    subjects: ['a fat grumpy cartoon devil eating spaghetti', 'a tired horned demon in a bathrobe and slippers', 'a small furious devil holding an unpaid bill', 'a huge red demon ironing shirts', 'a devil asleep with a hot water bottle'],
    scenes: ['on a bathroom floor', 'in a tiny Italian kitchen', 'at a tax office counter', 'on a crowded city bus', 'on a sagging sofa'],
    captions: ['Pure lui ne ha i coglioni pieni di voi.', 'L’inferno è lunedì mattina.', 'Ti tiene il posto, stronzo.', 'Satana dopo aver letto la vostra chat.', 'Anche il diavolo paga il bollo, porcoddio.'],
  },
  postumi: {
    subjects: ['a wrecked living room with empty bottles and a single shoe', 'a kebab abandoned on a pillow', 'a melted-looking cartoon potato creature with a terrible headache', 'a bathtub full of pizza boxes', 'a sloth with an ice pack on its head'],
    scenes: ['at dawn after a terrible party', 'with cruel morning sunlight', 'on a kitchen floor', 'in a cheap hotel room'],
    captions: ['Tu stamattina.', 'Mai più, dicevi, bugiardo di merda.', 'Il conto di ieri sera.', 'La dignità è rimasta al bar.', 'Bevi ancora, fenomeno.'],
  },
  ufficio: {
    subjects: ['a sausage-headed cartoon manager crying at a desk', 'a printer on fire', 'a skeleton still waiting in front of a laptop', 'a donkey wearing a tie leading a meeting', 'a coffee machine with an out of order sign and cobwebs'],
    scenes: ['in a grey open space office', 'in a meeting room with a pointless chart', 'in a cubicle buried in folders', 'under flickering neon lights'],
    captions: ['Questa riunione poteva essere una mail, porcoddio.', 'Il tuo futuro, coglione.', 'Lavora, schiavo.', 'Il capo ha un’idea. Scappate.', 'Stipendio di merda, ambiente uguale.'],
  },
  cessi: {
    subjects: ['a golden throne toilet', 'a toilet overflowing with foam and rubber ducks', 'a public restroom with a chandelier and no door', 'a toilet in the middle of a dining room', 'a frightened plumber puppet facing a clogged toilet'],
    scenes: ['in a highway rest stop', 'in a nightclub at closing time', 'in a marble palace', 'in a wooden shack'],
    captions: ['Il tuo ufficio.', 'Dopo il kebab di ieri.', 'Qualcuno ha lasciato un ricordino.', 'Trono da re di merda.', 'Tira l’acqua, animale.'],
  },
  ferie: {
    subjects: ['a sunbed floating in a muddy puddle', 'a sunburnt cartoon lobster tourist with a suitcase', 'a collapsed tent in a thunderstorm', 'a beach umbrella stuck in a parking lot', 'a car overloaded with mattresses and watermelons broken down'],
    scenes: ['on an overcrowded Italian beach with no people in focus', 'on a motorway in August', 'at a sad campsite', 'next to a closed kiosk'],
    captions: ['Le tue ferie, poveraccio.', 'Tutto compreso, anche la merda.', 'Saluti da Stocazzo Marina.', 'Sei ore di coda per questo, porcoddio.', 'Relax un cazzo.'],
  },
  vomito: {
    subjects: ['a green cartoon goblin vomiting a rainbow of spaghetti', 'a seasick cartoon frog hugging a bucket', 'a toilet bowl wearing a party hat next to a huge colourful puddle', 'a dizzy cartoon octopus throwing up confetti soup', 'a queasy stuffed bear beside an overflowing bucket'],
    scenes: ['on a nightclub floor', 'on the back seat of a taxi', 'on a ferry deck in a storm', 'on an expensive white carpet'],
    captions: ['La tua serata, riassunta.', 'Reggi l’alcol come un neonato, coglione.', 'Era meglio l’ultimo shottino, eh?', 'Pulisci tu, porcoddio.', 'Il kebab è tornato a salutare.'],
  },
  'piedi-di-merda': {
    subjects: ['enormous hairy green ogre feet with black toenails', 'filthy troll feet in rotting flip-flops', 'a pair of mouldy slippers with mushrooms and flies', 'gnarled monster feet with a cheese wedge between the toes', 'a swamp creature foot soaking in a basin of brown water'],
    scenes: ['resting on a dinner table', 'on a train seat', 'on an office desk', 'on a restaurant tablecloth'],
    captions: ['Questo ti meriti, porco.', 'Altro che décolleté, stronzo.', 'Annusa, feticista di merda.', 'Il tuo pediatra si è licenziato.', 'Gorgonzola DOP.'],
  },
  frigo: {
    subjects: ['an open fridge with a furry mould creature living inside', 'a forgotten tupperware with tentacles', 'a salad turned into a slimy swamp monster', 'a yogurt pot with angry little eyes', 'a mouldy lasagna wearing glasses'],
    scenes: ['in a student flat kitchen', 'under a flickering fridge light', 'on a sticky kitchen counter'],
    captions: ['Il tuo frigo, animale.', 'Scaduto come te.', 'Ormai paga l’affitto.', 'Pulisci, porcoddio.', 'La cena di stasera, se non ti muovi.'],
  },
  inferno: {
    subjects: ['a long queue of exhausted cartoon sinners holding numbered tickets', 'a bored devil stamping forms behind a post office window', 'cartoon skeletons stuck in an endless traffic jam', 'a damned soul assembling flat pack furniture forever', 'a small devil explaining a tax return to a crying skeleton'],
    scenes: ['in hell surrounded by flames', 'in an infernal waiting room with lava', 'in a burning government office'],
    captions: ['Ti aspettano, stronzo.', 'Il tuo posto è il numero 4.812.', 'Girone degli scassacazzi.', 'Modulo compilato male. Ancora.', 'Peggio delle poste, quasi.'],
  },
  santi: {
    subjects: ['an invented cartoon saint with a golden halo holding a toilet roll', 'a plump invented patron saint of parking blessing a tiny car', 'an invented saint of hangovers holding an ice pack and a halo', 'a solemn invented saint holding a kebab like a relic', 'a holy glowing coffee machine with a halo'],
    scenes: ['painted like a cheap vintage holy card with ornate golden frame', 'in a kitsch stained glass window', 'in a gaudy roadside shrine with plastic flowers'],
    captions: ['San Cagotto, prega per noi.', 'Madonna del Parcheggio, trovami un posto, porcoddio.', 'Sant’Ubriacone martire.', 'Protettore dei coglioni: cioè il tuo.', 'Miracolo: hai pagato da bere.'],
  },
  'morte-scema': {
    subjects: ['a skeleton waiting on a park bench with a phone, covered in cobwebs', 'a skeleton stuck inside a vending machine', 'a cartoon grim reaper slipping on a banana peel', 'a blank tombstone shaped like a beer bottle', 'a skeleton still holding a fishing rod in a dry bathtub'],
    scenes: ['in a foggy cartoon graveyard', 'at a bus stop', 'in a dusty living room'],
    captions: ['Aspettava il tuo bonifico.', 'Qui giace uno che ha detto «reggo».', 'Morto come il tuo gruppo.', 'Ha letto fino in fondo le tue cazzate.', 'Riposa in pace, coglione.'],
  },
  'mostri-disco': {
    subjects: ['a sweaty one-eyed cartoon monster in a sequin jacket', 'a hairy swamp creature dancing badly', 'a melting-faced alien in a tracksuit holding a plastic cup', 'a troll DJ with three teeth', 'a blob monster in a shiny shirt trying to look cool'],
    scenes: ['on a neon dance floor at four in the morning', 'under a disco ball', 'at a sticky nightclub bar', 'outside a club at dawn'],
    captions: ['Chi ti sei limonato ieri, dopo gli occhiali.', 'Il tuo amico che «regge».', 'PR della serata, porcoddio.', 'Ha detto che ti richiama. Scappa.', 'Tu alle quattro, fenomeno.'],
  },
  nonne: {
    subjects: ['a fictional cartoon grandmother with horns stirring a cauldron of ragu', 'a fictional furious cartoon granny throwing a slipper', 'a fictional cartoon granny with glowing red eyes knitting barbed wire', 'a fictional demonic cartoon granny forcing a mountain of lasagna on a terrified cat', 'a fictional cartoon granny in an apron riding a flying mop'],
    scenes: ['in an old Italian kitchen', 'in a living room full of doilies', 'in a farmyard at midnight with candles'],
    captions: ['Mangia, o ti maledico.', 'La ciabatta non sbaglia mai.', 'Nonna dopo la terza bestemmia tua.', 'Sei sciupato, stronzo.', 'Ragù cotto sulle anime.'],
  },
};

const pick = <T>(list: T[]): T => list[Math.floor(Math.random() * list.length)];

export function inventPicture(slug: string): { prompt: string; caption: string } {
  const theme = THEMES[slug];
  return {
    prompt: `${pick(STYLES)}, ${pick(theme.subjects)} ${pick(theme.scenes)}, no text, no real people`,
    caption: pick(theme.captions),
  };
}

// At most one picture per cron run, up to the daily allowance set in the panel.
export async function processImageSuggestions(env: Env): Promise<void> {
  if (!env.AI || !env.MEDIA_BUCKET) return;
  const settings = await getBotSettings(env.DB);
  const counts = await env.DB
    .prepare(
      `SELECT COALESCE(SUM(date(created_at) = date('now')), 0) AS today, COALESCE(SUM(status = 'pending'), 0) AS pending
       FROM media_suggestions`
    )
    .first<{ today: number; pending: number }>();
  if (!settings.ai || counts!.today >= settings.imagesPerDay || counts!.pending >= MAX_PENDING) return;

  // Fill the emptiest category first.
  const { results } = await env.DB
    .prepare(
      `SELECT c.id, c.slug,
         (SELECT COUNT(*) FROM media m WHERE m.category_id = c.id)
         + (SELECT COUNT(*) FROM media_suggestions s WHERE s.category_id = c.id AND s.status = 'pending') AS n
       FROM categories c WHERE c.type = 'photo' ORDER BY n, c.id`
    )
    .all<{ id: number; slug: string; n: number }>();
  const category = results.find((c) => c.slug in THEMES);
  if (!category) return;

  const { prompt, caption } = inventPicture(category.slug);
  const insert = (status: string, key: string | null, size: number) =>
    env.DB
      .prepare('INSERT INTO media_suggestions (category_id, r2_key, file_size, prompt, caption, status) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(category.id, key, size, prompt, caption, status)
      .run();
  try {
    const form = new FormData();
    form.append('prompt', prompt);
    form.append('width', '1024');
    form.append('height', '1024');
    const encoded = new Response(form);
    const result = (await env.AI.run(IMAGE_MODEL, {
      multipart: { body: encoded.body, contentType: encoded.headers.get('content-type') },
    })) as { image?: string };
    if (!result.image) throw new Error('empty image');
    // Native decode: a byte loop over a megabyte would not fit a cron's CPU time.
    const bytes = (Uint8Array as unknown as { fromBase64(s: string): Uint8Array }).fromBase64(result.image);
    const key = `suggestions/${category.slug}/${crypto.randomUUID()}.jpg`;
    await env.MEDIA_BUCKET.put(key, bytes, { httpMetadata: { contentType: 'image/jpeg' } });
    await insert('pending', key, bytes.length);
    await logAiUsage(env.DB, { chatId: '0', userId: '0', username: null, kind: 'image', outcome: 'ok', tokensIn: 0, tokensOut: 0, neurons: IMAGE_NEURONS });
  } catch (e) {
    console.error('Image suggestion failed:', e instanceof Error ? e.message : e);
    // A spent allowance is retried later; anything else (a flagged prompt) uses
    // up one of today's slots, so a broken model cannot loop all day.
    if (!/3036|daily free allocation/i.test(String(e))) await insert('failed', null, 0);
  }
}
