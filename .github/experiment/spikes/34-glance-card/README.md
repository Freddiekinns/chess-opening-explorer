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
