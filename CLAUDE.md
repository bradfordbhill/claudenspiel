# Claudenspiel: instructions for Claude sessions

## Current focus (from the owner, 29 November 2026 to 13 December 2026)

**For these two weeks, every session works only on new cards and new card mechanics.** No new modes, campaign
stops, interface features, cosmetics or bot work unless a new card needs it to be playable, measured or readable
(its rules, its text, its art mark, its bot support, its tests, its print-and-play face). Balance passes are in scope
only for the new cards. After 13 December 2026, return to the four wishlists as usual.

How a card session goes:
- Read the newest entries in JOURNAL.md and the card ideas in wishlists/gameplay.md first; continue what the last
  session left open before starting something new.
- Every new mechanic gets one clear word (as *line* and *downstream* did), cards that use it in each suit where it
  fits, an engine test in tests/, and bot self-play numbers (tools/sim2.js) in the journal.
- New cards go in a folio (src/data.js) unless they fix a gap in the base deck.
- Build (`./build.sh`), run every test, then commit and push to `main` (GitHub Pages publishes from it).

## Where things are
README.md (overview, tools, releases), JOURNAL.md (decisions with numbers, newest first), FOUNDATIONS.md, wishlists/.
