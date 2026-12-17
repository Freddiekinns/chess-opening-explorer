# 10 — Do learners come back? (2026-12-17, night 8)

Source: PostHog via `skills/analytics/query.js`, 90 days to 2026-12-16,
`$REAL` (production, owner's devices and data-centre bots dropped). Totals
only.

## Why it matters

Ideas 7, 11, 14 and 15 remember a learner in `localStorage` ("lines due",
"re-test later", "weakest part first", mixed review across visits). PostHog
here is `persistence: 'localStorage'` with an anonymous id kept in
`localStorage` (`packages/web/src/lib/analytics.ts`). So a "returning person"
in PostHog is the same browser keeping the same storage. That is exactly who a
`localStorage` feature could greet. The measure fits the ideas closely.

## Results

- **People by days seen:** 386 on one day, 14 on two, 5 on four or more. So
  **19 of 405 (4.7%) came back on another day.**
- **Practisers:** 50 people started practice or the play-through. **4 of them
  were seen on a later day after practising.** Of non-practisers, 14 of 355
  came back.
- **The site's one memory feature,** `repertoire_toggle`, was used by 3 people
  (5 times) in 90 days.
- **Within one visit:** 52 sessions started practice. 39 started once and 13
  started 2+ times (re-starts and new lines aren't told apart). 22 sessions
  had a complete.
- **Google landings on opening pages** (idea 16's demand): of 132 visits that
  landed on a named page, 1 landed on one of spike 33's engine-confirmed trap
  positions. Creators' demand is real: 73 of 1,418 indexed videos have "trap"
  in the title.

## Caveats

- Small numbers: about 50 people a week. Read 4.7% as "about 1 in 20", not a
  precise rate.
- Undercounts returns: another device, private windows, cleared storage, and
  Safari dropping script storage after 7 days of no visits. A
  `localStorage` feature loses those people too.
- Ad blockers hide some people entirely, returners or not.

## What it says

The site is a **one-visit site**: about 19 in 20 people come once. Anything
that waits for the learner's next visit in the same browser reaches about 4
practisers a quarter today. Value has to land **inside the one visit**, or the
learner has to **carry something away** that brings them back (a calendar
entry, a sheet, a link) without the site remembering them.
