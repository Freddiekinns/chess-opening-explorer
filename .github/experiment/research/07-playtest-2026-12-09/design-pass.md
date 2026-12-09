# Design pass on the play-through (round 2, night 1)

An independent designer (subagent, Opus) walked the play-through on the
French Exchange and the Najdorf 6.Bg5 at 390×844 and 1280×800 and judged
integration, hierarchy, the design system and feedback. Asked for by the owner
in #249 (2026-12-08: "Maybe doing an impeccable pass is wise?"). Screenshots
were in the container only.

## Findings, condensed

- **Integration.** Phone: reads as part of the page. Desktop: reads as a widget.
  The step pills and × sit above the board while the text and buttons sit in
  the right column. The board shrinks from 460 to 420 px on open, because the
  phone clamp applies on desktop too. Common plans, with its own second board,
  stays live under the practice board, and Overview hides on desktop but not on
  a phone.
- **Hierarchy.** The intro has four controls of nearly equal weight. The finish
  has two orange actions (Next line, More puzzles) that compete. Puzzles show
  another game's position under the opening's title, with only a grey line of
  context.
- **Design system.** Font sizes and radii are hardcoded instead of tokens. The
  borders (`--color-border`) almost vanish. Orange marks the line's bar, which
  breaks the brand's "orange is a bookmark" rule. The note is amber while its
  arrow is green. Controls use unicode glyphs (▶ → × ✓ ▸) where the system wants
  Lucide icons. The active step pill is an outline, but the page's chips are
  filled.
- **Feedback.** A correct move in From memory gets no acknowledgement (no
  flash, no sound), and a wrong one snaps back silently. "Not quite" stays up
  after the opponent's reply. The autoplay pacing (900 ms a ply) works.

## Its five changes, by impact for effort

1. Feedback on every move (small): flash the square, play the page's move
   sound, and give the note a neutral colour with a rule in the arrow's colour.
2. Tokens and icons (small).
3. One header for the steps on desktop, and keep the board's size (larger).
4. A calmer intro and finish: one primary action each (small).
5. Quiet the page while practising: hide Common plans and Overview at both
   sizes (small).

What the team did with each is in the night's journal entry.
