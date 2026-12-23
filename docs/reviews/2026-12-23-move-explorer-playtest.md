# Move explorer: playtest of the prototypes

_The page was redesigned later the same day. See
`2026-12-23-move-explorer-design-review.md` for what changed and why._

**Question:** which way of exploring by moves works best, and for whom?
**Answer:** a single page with a branching map of next moves at the top and the
opening's content below it. It beat the Table, Page and Map versions. The design
is in `docs/superpowers/specs/2026-12-22-move-explorer-design.md` (#304).

**These were simulated visitors, not real ones.** They catch things that are
missing, hidden or misread. They can't show whether people enjoy it or return.

## Method

The same six players and 13 questions were run on every version, at 375x660 and
1366x820. A script counted taps and whether the answer was on screen.

| Player | Wants                                                             |
| ------ | ----------------------------------------------------------------- |
| Sam    | New. Plays 1.e4, Nf3, Bc4: what is this and what am I aiming for? |
| Priya  | 1500. Meets the Caro-Kann: what is played, and what wins?         |
| Tom    | Browsing, no move in mind                                         |
| Kim    | Learn the King's Indian tonight: plans, a video, practise it      |
| Lee    | Opponent left the usual moves                                     |
| Ana    | Strong. Compare beginners with experts                            |

Then one reviewer (an AI agent that had not built any of them) used all four
versions under neutral letters, without being told which was new.

## What happened

| On a phone                 | Table      | Page          | Map          | One page (final) |
| -------------------------- | ---------- | ------------- | ------------ | ---------------- |
| Plans, Italian Game        | 296px down | 758px down    | 985px down   | one tap          |
| First video, King's Indian | one tap    | 1,207px down  | 1,409px down | one tap          |
| Somewhere to start         | none       | none          | none         | on screen        |
| Win rate for each move     | bar only   | best one only | shading only | number, sortable |

- **Table:** the bars had no numbers and looked alike, and the expert column was
  taken for a win rate.
- **Page:** the quickest plain answer, but dull to browse.
- **Map:** liked, but percentages of the parent block were read as shares of all
  games, the shading was read as decoration, and "Other" blocks dominated.
- **One page, first try:** fixed all of that but pushed the next moves down to
  about one row on a phone. Reworked and run again.
- **One page, final:** all 13 questions answered on screen at both sizes, and no
  errors or sideways overflow in 216 random positions.

The reviewer ranked them: One page, Page, Map, Table.

## Fixed after the review

White stays at the bottom; replies on a phone no longer need a sideways swipe;
game counts added; "wins most" needs a real lead; the level is named at the top
on a phone; move lists no longer pose as names; "usual" replaced by the actual
average; clearer off-book and practice wording. These fixes were checked by
script and by eye, not by a second blind review.

**Not taken:** offering the next move after practice. The owner has ruled that
practice ends by leading back.

## Noticed on the way

The King's Indian after 3...Bg7 lists "Breaking Down The Trompowsky Attack" as
its first video. The title also names the King's Indian, so the matcher is not
plainly wrong, but it is a poor first choice.

## Not tested

Real people, a real phone, and playing a video beside the board.

## Second round: the map, and one column against tabs

The owner liked the structure and asked about the map's spacing, how many steps
it should show, whether "Leads to" repeats it, and whether the content should be
one column or separate tabs. Every combination was run with the same players.
One question was added: Kim reads the King's Indian plans while playing four
more moves. Do the plans and the next moves both stay in view?

| Reading plans while playing on    | Next move in view | Plans in view | Taps |
| --------------------------------- | ----------------- | ------------- | ---- |
| One column                        | 0 of 4            | 4 of 4        | 8    |
| Tabs, next moves above each       | 4 of 4            | 4 of 4        | 4    |
| One column, next moves follow you | 4 of 4            | 4 of 4        | 4    |

| Map on a computer          | Text on the first screen | Replies shown           |
| -------------------------- | ------------------------ | ----------------------- |
| Next move only             | 52                       | none                    |
| Next move, and its replies | 64                       | five for one move       |
| Two replies to every move  | 75                       | two for each, few names |

**Verdict:** next move and its replies in one column on a computer; next move
only, in tabs, on a phone. The space figures behind that are in the spec.

All 14 questions were answered on screen at both sizes, and 230 random positions
had no faults.

**Found and fixed:** the page named a winning move that was hidden under "more
moves"; the wrong link lit up while reading plans.

**Limits:** scripted players only. No second blind review, real phone or real
person yet.
