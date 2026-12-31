/**
 * Opening names typed in another language, put into the words our names use.
 *
 * "Sizilianische Verteidigung" and "Defensa siciliana" are the Sicilian Defense
 * to the people typing them. Word by word rather than a list of whole names, so
 * that a variation keeps working: "Defensa siciliana variante Najdorf".
 *
 * `search()` asks this only once a name as typed has matched nothing, so an
 * English query never reaches it. Checked by hand against Wikidata's labels in
 * Spanish, Portuguese, French, Italian, German, Polish, Russian and Vietnamese.
 */

/** Our words, then what other languages say for them, in any spelling `fold` evens out. */
const NAMES = {
  sicilian: 'sizilianischen, sizilianisches, sizilianer, siciliana, sicilienne, sizilianisch, sizilianische, sycylijska, сицилианская, сицилианка, sicilia',
  french: 'franzosischen, francesa, francaise, francese, franzosisch, franzosische, francuska, французская, phap',
  italian: 'italienischen, italiana, italiano, italienne, italienisch, italienische, wloska, итальянская, italia',
  english: 'inglesa, anglaise, inglese, englisch, englische, angielska, английское',
  scandinavian: 'escandinava, scandinave, scandinava, skandinavisch, skandinavische, skandynawska, скандинавская',
  dutch: 'holandesa, hollandaise, olandese, hollandisch, hollandische, holenderska, голландская, ha lan',
  scotch: 'schottischen, escocesa, escoces, ecossaise, ecossais, scozzese, schottisch, schottische, schottisches, szkocka, шотландская',
  vienna: 'vienesa, vienense, viena, viennoise, viennese, wiener, wiedenska, венская',
  slav: 'eslava, slave, slava, slawisch, slawische, slowianska, славянская',
  catalan: 'catalana, catala, catalane, katalanisch, katalanische, katalonska, каталонское',
  latvian: 'leton, letao, letton, lettone, lettisch, lettisches, lotewski, латышский',
  danish: 'danes, dinamarques, danois, danese, danisches, dunski, северный, dan mach',
  hungarian: 'hungara, hongroise, ungherese, ungarische, wegierska, венгерская',
  polish: 'polaca, polonaise, polacca, polnische, polska, польская',
  budapest: 'budapeste, budapester, budapesztenski, будапештский',
  london: 'londres, londra, londoner, londynski, лондонская',
  modern: 'moderna, moderne, nowoczesna, современная',
  indian: 'india, indienne, indiana, indisch, indische, indyjska, индийская',
  petrovs: 'rusa, russa, russe, russische, rosyjska, русская, петрова, petrov, petroff',
  benko: 'volga, wolga, wolzanski, волжский',
  'ruy lopez': 'spanischen, spanisches, espanola, espanhola, espagnole, spagnola, spanisch, spanische, hiszpanska, испанская, tay ban nha',
  'queens gambit': 'damengambit, gambito de dama, gambito da dama, gambito da rainha, gambit dame, gambit de la dame, gambetto di donna, gambit hetmanski, gambit krolowej, ферзевый гамбит, gambit hau',
  'kings gambit': 'konigsgambit, gambito de rey, gambito do rei, gambit du roi, gambit roi, gambetto di re, gambit krolewski, королевский гамбит, gambit vua',
  'kings indian': 'königsindischer, indio de rey, indio do rei, indiano di re, konigsindisch, konigsindische, староиндийская, india de rey, india do rei, est indienne, indienne du roi, est indiana, indiana di re, krolewsko indyjska',
  'queens indian': 'damenindisch, damenindische, новоиндийская, india de dama, india da dama, ouest indienne, ovest indiana, indiana di donna, hetmansko indyjska',
  'old indian': 'altindisch, altindische, india antigua, india antiga, vieille indienne, vecchia indiana',
  'nimzo indian': 'nimzoindia, nimzoindische, nimzoindisch, nimzowitsch indisch, nimzowitsch indische, obrona nimzowitscha, защита нимцовича',
  'four knights': 'vierspringerspiel, cuatro caballos, quatro cavalos, quatre cavaliers, quattro cavalli, czterech skoczkow, четырех коней',
  'three knights': 'dreispringerspiel, tres caballos, tres cavalos, trois cavaliers, tre cavalli, trzech skoczkow, трех коней',
  'two knights': 'zweispringerspiel, dos caballos, dois cavalos, deux cavaliers, due cavalli, dwoch skoczkow, двух коней',
  'bishops opening': 'lauferspiel, apertura de alfil, apertura del alfil, abertura do bispo, debut du fou, partita di alfiere, partita dell alfiere, debiut gonca, дебют слона',
  'center game': 'mittelgambit, apertura del centro, abertura do centro, partie du centre, partita del centro, debiut centralny, центральный дебют',
  'queens pawn':
    'damenbauernspiel, peon de dama, peao da dama, pion dame, pedone di donna, дебют ферзевых пешек',
  'kings knight':
    'konigsspringerspiel, cavalo do rei, cavalier roi, cavallo di re, дебют королевского коня',
  berlin: 'berliner, berlinesa, berlinense, berlinoise, berlinese, berlinska, берлинская',
  // Players' names, where the spelling or a case ending differs.
  'caro kann': 'каро канн',
  alekhine: 'алехин, alechin, alechina, aljechin, алехина',
  philidor: 'philidora, филидора',
  pirc: 'pirca, пирца',
  grunfeld: 'grunfelda, gruenfelda, grunfeldindisch, grunfeldindische, грюнфельда',
  evans: 'evansa, evansgambit, эванса',
  benoni: 'бенони',
  reti: 'retiego, рети',
  najdorf: 'найдорфа',
  trompowsky: 'trompovsky, trompowskiego, тромповского',
  bogoljubow: 'bogoljubov, bogolubowa, боголюбова',
  alapin: 'алапина',
  marshall: 'marshalla, маршалла',
  zukertort: 'цукерторта',
  englund: 'энглунда',
  nimzowitsch: 'nimzovich, nimzovitch, nimzowitscha, нимцовича',
  morra: 'morragambit, морра',
  // What kind of line it is.
  accepted: 'aceptado, aceito, accepte, accettato, angenommen, angenommenes, przyjety, принятый',
  declined: 'rehusado, declinado, recusado, refuse, rifiutato, abgelehnt, abgelehntes, odrzucony, отказанный',
  exchange: 'cambio, troca, echange, scambio, cambi, abtausch, abtauschvariante, wymienny, разменный',
  advance: 'avance, avanco, avanzata, vorstoss, vorstossvariante',
  dragon: 'dragao, dragone, drachen, drachenvariante, smoka, дракона',
  closed: 'cerrado, fechado, geschlossener, cerrada, fechada, fermee, chiusa, geschlossene, zamknieta, закрытая',
  open: 'abierta, aberta, ouverte, aperta, offene, otwarta, открытая',
  classical:
    'clasica, clasico, classica, classico, classique, klassisch, klassische, klasyczny, классический, классическая',
  accelerated:
    'acelerado, acelerada, accelere, accelerato, accelerata, beschleunigte, beschleunigter, ускоренный',
  'semi slav': 'semieslava, semi eslava, semi slave, semi slava, halbslawisch, halbslawische, полуславянская',
  gambit: 'gambito, gambetto, гамбит',
  attack: 'ataque, attaque, attacco, angriff, atak, атака',
  system: 'sistema, systeme, система',
};

/** "Defence", "opening", "game", "variation": they show the language, not the opening. */
const GENERIC =
  'defensa, defesa, difesa, verteidigung, obrona, защита, apertura, abertura, ouverture, eroffnung, otwarcie, debiut, debut, дебют, начало, partida, partie, partita, partia, партия, variante, wariant, вариант, phong thu, khai cuoc, van co';

/** Dropped beside a word we know, but no reason to translate. */
const FILLER = new Set('der den des dem im in de da do dos del dello dell dei di du la le les el los il d l y e et und'.split(' '));

/** Lower case, no accents, one space between words. Unlike `normalise`, keeps Cyrillic. */
function fold(text) {
  return (text || '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/ł/g, 'l')
    .replace(/đ/g, 'd')
    .replace(/ß/g, 'ss')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

const ENGLISH = new Map();
for (const phrase of GENERIC.split(', ')) ENGLISH.set(fold(phrase), '');
for (const [english, others] of Object.entries(NAMES)) {
  for (const phrase of others.split(', ')) ENGLISH.set(fold(phrase), english);
}
const LONGEST = Math.max(...[...ENGLISH.keys()].map((phrase) => phrase.split(' ').length));

/**
 * The query in our words, or null when nothing in it is known to be another
 * language's. The longest phrase wins: "gambito de dama" before "gambito".
 */
function toEnglish(query) {
  const words = fold(query).split(' ');
  const english = [];
  let known = false;
  for (let i = 0; i < words.length; ) {
    let length = Math.min(LONGEST, words.length - i);
    while (length > 0 && !ENGLISH.has(words.slice(i, i + length).join(' '))) length--;
    if (length > 0) {
      english.push(ENGLISH.get(words.slice(i, i + length).join(' ')));
      known = true;
    } else if (!FILLER.has(words[i])) {
      english.push(words[i]);
    }
    i += length || 1;
  }
  return (known && english.filter(Boolean).join(' ')) || null;
}

module.exports = { toEnglish, fold, ENGLISH };
