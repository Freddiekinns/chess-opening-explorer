# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Improving club players, roughly under 1800, who are building or repairing an
opening repertoire and need guidance rather than raw data. Design for the
learner. Stronger players looking something up are incidental, not a target
audience.

## Product Purpose

Opening Book (openingbook.xyz) helps players discover, understand and practise
chess openings. Success is a learner leaving a position knowing what it is
trying to do, what to play next, and where to go to study it further.

## Positioning

- **Everything for a position on one page.** For each of 12,000+ openings:
  Lichess popularity stats, curated Lichess studies, matched YouTube videos, and
  plans, gathered by position rather than scattered across sites.
- **Guidance, not a database.** Plain-language plans, a fixed style taxonomy and
  "what to play" help written for sub-1800 players.
- **A calm reference book.** An editorial reading experience, not a tool or SaaS
  dashboard.
- **Free, no account.** Everything works without sign-up; the repertoire lives
  in the browser.

## Operating Context

- Entry is usually a search engine landing on an opening detail page, or the
  landing page's search, "Most played" showcase and "Surprise me".
- Search accepts opening names, descriptive themes, ECO codes and pasted PGN.
- The detail page pairs an interactive board and move list with stats, plans,
  studies and videos, plus a practice mode (move trainer with hints, board flip
  and tap-to-move).
- Starred openings form a personal repertoire stored in LocalStorage.
- Full journeys: `.github/memory-bank/user-journeys.md`.

## Capabilities and Constraints

- **Never fabricate data.** Missing stats are omitted or shown as an explicit
  "no stats" state. Popularity stats cover all rated Lichess players, not master
  games, and must be labelled that way.
- **Crawlable pages.** 12,000+ indexed detail pages; markup, canonicals and
  payload size affect indexing and hosting cost. Never fetch large payloads on
  mount.
- **Mobile practice.** The trainer and detail page must work well on phones,
  including tap-to-move.
- Stack is fixed by the codebase: React 19 + TypeScript + Vite, CSS Modules with
  design tokens (legacy global styles in `src/styles/simplified.css`).

## Brand Commitments

- Name: **Opening Book**.
- Voice: British English, sentence case, confident and chess-literate; never
  marketing-cute or breathless.
- The incumbent visual system, "Warm Editorial Dark", is documented in
  `design-system/` at the repo root and is canonical for extension work.

## Evidence on Hand

- 12,377 openings with ECO codes and move sequences (`api/data/`).
- Lichess rated-games popularity stats for every position (a handful have no
  data and must stay empty).
- 17,079 study chapters from 444 curated Lichess studies, matched to ~4,500
  positions.
- Curated YouTube videos matched per opening and per family.
- No testimonials, user counts, press or ratings: do not invent any.

## Product Principles

1. Teach, don't just list: every surface should help a learner decide what to
   play or study next.
2. Real data or nothing: an honest gap beats a plausible number.
3. Read like a book: calm, structured, unhurried.
4. Free and immediate: no sign-up walls, no heavy loads before the first useful
   thing appears.
5. Every position page is an entry point: it must stand on its own for someone
   arriving from search.
