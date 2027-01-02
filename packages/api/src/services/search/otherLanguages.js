/**
 * Opening names typed in another language, put into the words our names use.
 *
 * "Sizilianische Verteidigung" and "Defensa siciliana" are the Sicilian Defense
 * to the people typing them. Word by word rather than a list of whole names, so
 * that a variation keeps working: "Defensa siciliana variante Najdorf".
 *
 * `search()` asks this only when no name has the words as typed. Checked by hand against Wikidata's labels in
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
    'damenbauernspiel, partie dame, peon de dama, peao da dama, pion dame, pedone di donna, дебют ферзевых пешек',
  'kings knight':
    'konigsspringerspiel, cavalo do rei, cavalier roi, cavallo di re, дебют королевского коня',
  berlin: 'berliner, berlinesa, berlinense, berlinoise, berlinese, berlinska, берлинская',
  // Where "defence" tells two openings apart.
  'english defense':
    'defensa inglesa, defesa inglesa, défense anglaise, difesa inglese, englische verteidigung, obrona angielska, английская защита',
  'polish defense':
    'defensa polaca, defesa polaca, défense polonaise, difesa polacca, polnische verteidigung, obrona polska, польская защита',
  'hungarian defense':
    'defensa hungara, defesa hungara, défense hongroise, difesa ungherese, ungarische verteidigung, obrona wegierska, венгерская защита',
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
  // The other way round from ours, so the exact name leads as it does in English.
  'london system':
    'sistema londres, sistema de londres, systeme de londres, systeme londres, sistema londra, sistema di londra, system londynski',
};

/** "Defence", "opening", "game", "variation": they show the language, and seldom the opening. */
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

/** The words we translate into. Typed whole, they are names, not the start of one. */
const OURS = new Set(Object.keys(NAMES).join(' ').split(' '));

/** What kind of line, not which: alone, they can't say what an unknown name is. */
const KINDS = new Set(
  'gambit attack system accepted declined exchange advance closed open classical accelerated'.split(' ')
);

/** The English for a phrase, or for the start of one when it ends the query. */
function lookUp(words, from, length, known) {
  const phrase = words.slice(from, from + length).join(' ');
  if (ENGLISH.has(phrase)) return ENGLISH.get(phrase);
  // Half typed: only beside words we know, so "class" alone stays English.
  const typing = from + length === words.length && words.at(-1).length >= 3;
  if (!typing || (length === 1 && (!known || OURS.has(phrase)))) return undefined;
  const whole = [...ENGLISH.keys()].find((key) => key.startsWith(phrase));
  return whole && ENGLISH.get(whole);
}

/**
 * A single word on its way to a name: "sizil", "сицил". Alone it has nothing
 * beside it to show the language, so it must be long enough and every phrase it
 * starts must mean the same opening ("königs" could be three).
 */
function startOfName(word) {
  if (word.length < (/[a-z]/.test(word) ? 5 : 4)) return null;
  const meant = new Set();
  for (const [phrase, english] of ENGLISH) if (phrase.startsWith(word)) meant.add(english);
  const [only] = meant;
  return meant.size === 1 && only && !KINDS.has(only) ? only : null;
}

/**
 * The query in our words, or null when nothing in it is known to be another
 * language's. The longest phrase wins: "gambito de dama" before "gambito".
 */
function toEnglish(query) {
  const words = fold(query).split(' ');
  if (words.length === 1 && !ENGLISH.has(words[0]) && !OURS.has(words[0])) {
    return startOfName(words[0]);
  }
  const english = [];
  let known = false;
  let unreadable = false;
  for (let i = 0; i < words.length; ) {
    let length = Math.min(LONGEST, words.length - i);
    let found;
    while (length > 0 && (found = lookUp(words, i, length, known)) === undefined) length--;
    if (length > 0) {
      english.push(found);
      known = true;
    } else if (/[^a-z0-9]/.test(words[i])) {
      unreadable = true; // our names are in Latin letters, so it could only be dropped
    } else if (!FILLER.has(words[i])) {
      english.push(words[i]);
    }
    i += length || 1;
  }
  const result = english.filter(Boolean);
  if (!known || (unreadable && result.every((word) => KINDS.has(word)))) return null;
  return result.join(' ') || null;
}

module.exports = { toEnglish, fold, ENGLISH };
