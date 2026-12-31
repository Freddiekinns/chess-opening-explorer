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
the site as much as the rest. Few people search at all, so this helps a handful a month.
A browser's language isn't proof of what someone types, and we never record the text.

**Method.** Wikidata's labels (`names.rq`, CC0) in eight languages, typed into the
site's own search (`search.js`). "First" means the same first result as the English name.

| | Names | First, today | First, with the word list | Nothing, today | Nothing, with it |
| --- | --- | --- | --- | --- | --- |
| 40 most played openings | 227 | 29 | 185 | 121 | 6 |
| The next 120 | 472 | 82 | 217 | 219 | 60 |

**The second row is the fairer one:** the list was written with the first 40 in view. On
the next 120 it first scored 207 and 70; general words its misses showed were missing
("classical", "accelerated", German endings) took it to 217 and 60.
Some "misses" are only Wikidata's own naming ("Ataque Parham" finds the Parham Attack).

**What was built** (`feat/exp-local-names`): a word list on the server, asked only when
no name has the words as typed. It adds nothing to the page. `safety.js` lists the
dictionary words whose results change: four, all matches on letters inside another word
("russe" in "Brussels").

**Not covered:** people who search Google in their own language and never see the site.
The pages are in English and nothing here can measure that; Search Console could.

**Run it:** fetch `names.rq` from query.wikidata.org as JSON, then
`NAMES=1 node search.js <json> /home/user/ob es,pt 40` (`SKIP=40 ... 160` for row two).
