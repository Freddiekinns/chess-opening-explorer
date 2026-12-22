# At a glance, discoverability and practice — what the data says (2026-12-22)

The owner's three directions (`questions.md`, Decided 2026-12-21). Production
PostHog via `skills/analytics`, `$REAL` only, totals only. Windows are stated
per table. Numbers are small: read people, not percentages.

## How much of an opening page people see (90 days)

`$pageleave` on `/opening/…`, `$prev_pageview_max_content_percentage`: the
share of the page that was ever on screen.

| Seen      | Mobile people | median s | Desktop people | median s |
| --------- | ------------- | -------- | -------------- | -------- |
| ≤ 30%     | 10            | 6–12     | 1              | —        |
| 40–50%    | 11            | 10–16    | 13             | 49–84    |
| 60–70%    | 12            | 12–15    | 2              | —        |
| 80–100%   | 22            | 44–134   | 28             | 25–187   |

- Buckets above count a person once per bucket, so they overlap. Counted
  once each (critic, re-run): **12 of 48 phone visitors left within 15 s
  having seen half the page or less** (1 in 4); 18 of 48 ever left having
  seen half or less. Leaving early may also mean satisfied: the board and
  moves are on the first screen. Desktop visitors who leave early stay ~a
  minute.
- The Scotch (4.Nxd4) at 390×844 is 2.9 screens tall. The first screen holds
  the title, the style tags, the board, Practice and the move strip. Overview
  starts at 26% of the page, the explorer's stats at 34%, Common plans at 57%,
  Videos at 82% (`spikes/34-glance-card/map.js`). On desktop the first screen
  also holds the overview and the results bar.
- So on a phone, **nothing in the first screen says who plays this opening,
  how it scores, or what the idea is.**

## Which features people reach (90 days, people who viewed an opening page)

| Device  | People | Practice | Play-through | Saw videos | Clicked a video | Level picker | Navigated |
| ------- | ------ | -------- | ------------ | ---------- | --------------- | ------------ | --------- |
| Mobile  | 108    | 25       | 7            | 15         | 7               | 16           | 8         |
| Desktop | 132    | 17       | 2            | 33         | 5               | 18           | 19        |

- Practice is on the first screen and is the most used feature on a phone
  (23%).
- **Only 15 of 108 phone visitors ever had the video gallery on screen,** and
  7 of those 15 clicked a video. On desktop 33 saw it and 5 clicked. Those who
  scroll that far are self-selected, so the click rate overstates what a
  shortcut would earn; the reach gap is the finding.
- 109 of 245 people used any feature at all.

## Practice before and after the play-through (60 days)

| Period              | Opening-page people | Started | Finished |
| ------------------- | ------------------- | ------- | -------- |
| 10-23 to 12-15      | 159                 | 36      | 19       |
| 12-15 to 12-21      | 24                  | 9       | 5        |

- No drop after the switch; one week is too short to call a rise. The two
  periods count different events (`practice_start` stops on 12-15,
  `playthrough_start` takes over).
- Of 5 who finished a play-through, **2 opened another line** at the end
  (`playthrough_next`); what the other 3 did next isn't checked.
  Abandons: 4 people in Watch, 3 in Memory.

## What the page could say at a glance, from real data

On 199 pages Google visitors landed on (90 days), the page payload has: stats
with games 197, style tags 189, a plan sentence for each side 199, videos
199, a most-played reply 196. **All five: 186 of 199 (93%).** Style tags aren't in the strip; the side
the strip names isn't in the payload at all (spike 34 passed it by hand).
