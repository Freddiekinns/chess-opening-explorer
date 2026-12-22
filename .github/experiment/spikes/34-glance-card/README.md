# Spike 34 — an at-a-glance card on the phone page (2026-12-22)

Throwaway, in the container. `spike.js` reads the real page payload and
injects a card into the running app at 390×844; `map.js` measures where each
section sits on the page. Nothing here is app code.

Card, all from the payload: side; games and results; the plan sentence for
that side (`common_plans`); the most-played reply; four doors (Practise,
Plans, videos, studies).

**What it showed**

- The data fills it on 93% of landed pages (`research/11`).
- **Under the board it doesn't help:** the card starts at y≈650 on a
  390×844 screen, mostly under the tab bar (`fold-390.png`, `glance-390.png`
  scrolled 450 px). The 2 in 5 phone visitors who leave early never see it.
  The gist has to sit above the board: a one-line strip under the title, or a
  smaller board on arrival.
- Text needs care: plan sentences carry "e.g." asides, and the reply needs
  its move number from the FEN.
- The "so what": it tells a lander nothing the page lacks. What's new is that
  a phone visitor gets it in the first screen, with doors to what is below.
  That is the claim a prototype must test.

**Above the board (`strip.js`, `strip-375.png`)**

- A two-line strip under the title (side, games, results, the idea, the
  most-played reply) moves Practice from y=543 to 602 at 375×667. The tab
  bar starts at 607, so the board and Practice still fit in the first
  screen, with 5 px to spare. At 390×844 there are 167 px left, room for a
  row of doors.
- **Only with hand-written text.** The critic re-ran it with the real
  payload sentence: Practice's bottom went to 620, under the tab bar (607),
  and to 638 with the doors. It fits only if the idea is cut to about 8
  words, an editorial job nobody has solved. The real text also read
  "activity.. Most reply Nxd4."
- On the smallest phone, the doors don't fit as well. They go under the move
  strip there, or replace the style-tag row.

**Critic (Opus, high), night 11: fails the "so what" check as written.**
Every fact in the strip is already on the page, a scroll lower; the data
doesn't show that missing gist is why phone visitors leave. Behind a lab flag
no real visitor sees it, so its kill test can't run. Not promoted.
