# Spike 40: openings typed by their name in another language (2026-12-31)

**Idea 45,** for a learner the site doesn't serve: one who knows the Sicilian as
"Sizilianische Verteidigung" or "Defensa siciliana".

**Who they are** (PostHog, `$REAL`, 90 days to 2026-12-31, by browser language):

| | English browser | Another language |
| --- | --- | --- |
| People from Google | 129 | 76 |
| ...who practised | 17 | 15 |
| People who searched (any source) | 19 | 12 |
| ...who were told "no results" | 1 | 2 |

So about 2 in 5 of the people Google sends don't have an English browser, and they use
the site as much as the rest. Few people search at all: 12 in 90 days with such a
browser, and nothing shows any of them typed a foreign name. So this is cheap, not urgent.
A browser's language isn't proof of what someone types, and we never record the text.

**Method.** Wikidata's labels (`names.rq`, CC0) in eight languages, typed into the
site's own search (`search.js`). "First" means the same first result as the English name.

Counts are Wikidata's names. "Other" is a different family first, though some are only
Wikidata's own naming ("Ataque Parham" finds the Parham Attack).

| Openings, by games | Names | | First | Same family in the top 5 | Other | Nothing |
| --- | --- | --- | --- | --- | --- | --- |
| 1 to 40 | 227 | off | 29 | 21 | 56 | 121 |
| | | on | 186 | 22 | 12 | 7 |
| 41 to 160 | 472 | off | 82 | 36 | 135 | 219 |
| | | on | 233 | 72 | 87 | 80 |
| 161 on | 331 | off | 88 | 32 | 80 | 131 |
| | | on | 125 | 67 | 60 | 79 |

**The last row is the fair one.** The list was written with the first 40 in view and
improved from the misses of the next 120; the rest were never used.

**What was built** ([#323](https://github.com/Freddiekinns/chess-opening-explorer/pull/323), off): a word list on the server, asked only when
no name has the words as typed. It adds nothing to the page. `safety.js` lists the
dictionary words whose results change: four, all matches on letters inside another word
("russe" in "Brussels"). `english.js` tries 40 English queries that name no opening
exactly: three differ, two for the better.

**Not covered:** people who search Google in their own language and never see the site.
The pages are in English and nothing here can measure that; Search Console could.

**Run it:** fetch `names.rq` from query.wikidata.org as JSON, then
`NAMES=1 node search.js <json> /home/user/ob es,pt 40` (`SKIP=40 ... 160` and `SKIP=160 ... 400` for the other rows).
