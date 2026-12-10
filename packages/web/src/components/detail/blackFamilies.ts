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
 * White's own systems against a Black family, by the name's first variation
 * ("Sicilian Defense: Alapin Variation, …" → "Alapin"). Only the obvious ones
 * (owner, #249: "Alapin is clearly an opening for white"). Keyed by family id.
 */
export const WHITE_SYSTEMS: Record<string, ReadonlySet<string>> = {
  sicilian: new Set([
    'Alapin',
    'Delayed Alapin',
    'Closed',
    'Grand Prix',
    'Rossolimo',
    'Moscow',
    '3.Bb5+',
    'Bowdler Attack',
  ]),
};
