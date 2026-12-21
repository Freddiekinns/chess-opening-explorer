/** The families `api/data/families.json` marks as Black's; a test keeps them in step. */
export const BLACK_FAMILIES = new Set([
  'sicilian',
  'french',
  'caro-kann',
  'pirc-modern',
  'scandinavian',
  'alekhine',
  'petroff',
  'philidor',
  'slav',
  'kings-indian',
  'nimzo-indian',
  'queens-indian',
  'grunfeld',
  'dutch',
  'benoni-benko',
  'offbeat-e4',
]);

/**
 * White's own systems against a Black family, matched on the start of the
 * name's first variation ("Sicilian: Moscow 3...Nc6" → "Moscow"). Only the
 * obvious ones (owner, #249: "Alapin is clearly an opening for white").
 */
export const WHITE_SYSTEMS: Record<string, readonly string[]> = {
  sicilian: [
    'Alapin',
    'Delayed Alapin',
    'Closed',
    'Grand Prix',
    'Rossolimo',
    'Moscow',
    '3.Bb5+',
    'Smith-Morra',
  ],
};

/**
 * The learner's side for a page. White's own systems against a Black family
 * (`WHITE_SYSTEMS`) are White's with every subline. Otherwise the name's last
 * telling word: Defense, Declined, Accepted, Countergambit or Counterattack are
 * Black's; Gambit, Attack, System or Opening are White's (Center Attack is
 * White's, Traxler Counterattack Black's). No such word: the family's side, so
 * "Sicilian: Sozin-Najdorf" is Black's (owner, #249: a rough rubric for the
 * obvious ones). Otherwise White.
 */
export function defaultSide(name: string, family?: string): 'white' | 'black' {
  // "Sicilian Defense: Alapin Variation, …" and "Sicilian Defense, Alapin Variation".
  const rest = name.includes(': ') ? name.split(': ')[1] : name.split(', ')[1];
  const variation = rest?.split(', ')[0];
  if (
    family &&
    variation &&
    WHITE_SYSTEMS[family]?.some((s) => variation === s || variation.startsWith(s + ' '))
  )
    return 'white';
  let side: 'white' | 'black' | null = null;
  const re =
    /(Defen[cs]e|Declined|Accepted|Countergambit|Counterattack)|(Gambit|Attack|System|Opening)/g;
  for (const m of name.matchAll(re)) side = m[1] ? 'black' : 'white';
  return side ?? (family && BLACK_FAMILIES.has(family) ? 'black' : 'white');
}
