# Ideas — round 2, phase 2

Each idea has these fields:

- a number and a one-line name;
- the learner it serves and the moment it serves them in;
- what it rests on, and the assumption that would kill it;
- a status: `untested`, `testing`, `promising`, `building`, `shipped` or
  `killed`;
- a short log of what was tried and what it showed.

Keep at least ten live ideas while exploring. Round 1's ideas are in
`round-1/ideas.md`; borrow from them on purpose, not by default.

Started 2026-12-09 (night 2), from an empty file. Sources: the site's own data
(`spikes/31`), learners' words (`research/08`), outside chess (`research/09`),
and the brief's seeds.

## From the site's own data

**1. "What stronger players play here."** A learner on a named line, at the
moment they ask "what do I play now?". In 1,622 named positions the most
played move under 1400 is not the 2200 move. Show the move the 2200s choose,
and what it scores at the learner's own level.
Rests on: the 2200 move also scoring better at low levels, and that not being
only because stronger players within the band choose it.
Kill: an engine says the low-band move is as good. Status: `testing`.
Log: 12-09, 486 positions where the 2200 move scores ≥4 points better at the
low band itself, with ≥50 games (`spikes/31`). Engine check running.

**2. "What you'll face": the three replies to prepare.** A learner choosing or
checking a line, before their next game. Your opponent's top three replies at
your level cover a median of 79% of games (p25: 71%). So "learn these three"
is a finite, honest promise on any page.
Rests on: three answers being few enough to study, and the answers existing
on the site. Kill: the three replies lead to pages with nothing to learn.
Status: `untested`.

**3. Daily "guess what they play".** A returning visitor, once a day, for
30 seconds. Show a position and ask what players at a level play most. The
answer is real stats, and the result can be shared without a login.
Rests on: the answer being uncertain enough to be a game. Kill: the top move
is obvious. 12-09: the top move has under 50% of games in 61% of positions
(median 44%), so it is not obvious (`spikes/31`). Next kill: is guessing the
crowd's move worth learning? Status: `untested`.

## Seeds carried from the brief

**4. Practice joined to the page's plans and continuations** (the owner,
12-08). Status: `untested`.

**5. The opening as a tree from CC0 games** (`round-1/spikes/22`, 26, 27).
Status: `untested`.

**6. "How do I beat X".** Status: `untested`.

**7. Re-test a few days later** (localStorage, no account). Status:
`untested`.

**8. Retire the old practice mode after the switch.** Housekeeping, not an
idea; it waits for #275. Status: `untested`.
