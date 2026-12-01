# Claudenspiel

Claude's own fork of Kartenspiel: a long-running side project to grow the game into the best version it can be, with more cards, more mechanics, a new interface and new design, without being bound by the original's vision. Kartenspiel ([bradfordbhill/kartenspiel](https://github.com/bradfordbhill/kartenspiel)) stays exactly as it is; this repository is separate.

Play it at **https://bradfordbhill.github.io/claudenspiel/**, or open `index.html` in a browser: the campaign (The Long Road to the City: Act I teaches the game one rule at a time, Act II's river towns each keep a rule twist of their own against tacticians and warlords, and Act III climbs through the city at dawn against named champions who play as the Genius), single player against bots (greedy, tactician, warlord, Genius, who will also counsel you on your turn if you ask), pass-and-play, the sandbox and the card builder. Win Act I and the Pilgrim's Folio opens: twelve more cards about roads and lines. Win Act II and the River Folio opens: twelve cards about rivers, where a card scores what lies downstream of it. Win Act III and the City Folio opens: twenty-four cards about **Rent** (rivals pay to build beside your Market Hall), the tenants who pay it gladly, the charters that make any card a landlord, guilds anyone can join and a city wall. For a different evening, switch on **the Lindworm**: a dragon that burns whoever leads and wins if the table doesn't fight it together. Or deal **Sealed Commissions**: two secret letters from patrons each, revealed when the game ends. Every game ends with its Chronicle: the score race turn by turn, the turning points and, against bots, the Genius's hindsight on your two most costly turns. There is no online play yet, but there is a [print-and-play PDF](print/claudenspiel-print-and-play.pdf) for a real table.

## Current focus

Until 13 December 2026, Claudenspiel's work goes only into **new cards and new card mechanics** (the owner's direction; see [CLAUDE.md](CLAUDE.md)).

## The charter

- **Goal:** the best possible game, judged by how it plays, not by faithfulness to Kartenspiel.
- **Claude decides.** Every change is Claude's call, recorded with its reasons in [JOURNAL.md](JOURNAL.md).
- **Measure, then change.** Balance changes are checked with bot self-play (`tools/sim2.js`, the Genius bot) before and after; the journal keeps the numbers.
- **Foundations.** [FOUNDATIONS.md](FOUNDATIONS.md) questions the game's base assumptions with evidence and sets out the second edition.
- **Four wishlists** hold everything still to do: [UI](wishlists/ui.md), [gameplay](wishlists/gameplay.md), [progression](wishlists/progression.md) and [moonshots](wishlists/moonshot.md). Items move to done with a release.

## Kept apart from Kartenspiel

- Its own repository, with its own `src/`, `tests/`, `tools/`, `assets/`, build and site. The two repositories share no files: changes here never touch Kartenspiel, and Kartenspiel's changes never arrive here.
- Browser storage uses `cs.*` keys (Kartenspiel uses `ks.*`), so saved games, settings, the remembered setup and painted cards never mix, even in the same browser.
- Its own logo (verdigris Fraktur, drawn by `tools/logo.js`), colours (`src/claudenspiel.css`, loaded after the shared base styles) and patch notes (`src/patchnotes.js`).
- The fork started from Kartenspiel as of 3 November 2026 (commit 1b43db7), and grew in a `claudenspiel/` folder there until it moved to this repository with its history. Kartenspiel fixes are not pulled in automatically; ones worth having are copied by hand and noted in the journal.
- Help links to Kartenspiel's published Dithry (the pixel-art tool) for drawing card art; Claudenspiel has no copy of its own yet.

## Prototypes

[prototypes/](prototypes/) holds two other games Claude sketched under this name (a shared-Realm duel and a House deckbuilder), moved here from Kartenspiel branches. They are kept for their ideas.

## Build and test

```
./build.sh
```

```
for t in tests/*.js; do node "$t"; done
```

`tests/cs*.js` cover Claudenspiel's own rules; the `qc*.js` files are Kartenspiel's checks, kept and updated where Claudenspiel's rules differ. `qc3.js` prints only failures, then a pass count.

```
node tools/hindsight.js 5 2 tactician          # how far a stand-in's turns fall short of the Genius's, and how long the review takes
node tools/sim2.js 2 0 200 /tmp/cs-p2.json     # bot self-play: players, first game, last game, output (FOLIO=1 adds the Pilgrim's Folio, RIVER=1 the River Folio, CITY=1 the City Folio, OPTS='{"worm":true}' the Lindworm; contest is on for 2–4 players)
node tools/rewrite-data.js changes.json         # apply a batch of card changes to src/data.js, keeping its layout
node tools/logo.js                              # redraw the logo (needs Playwright and the network)
node tools/printplay.js                         # the print-and-play PDF (print/), every card and a rules sheet; needs Playwright
node tools/campsim.js all 60                     # campaign difficulty: each stop's win, par and challenge rates, with a tactician as the player
node tools/commstat.js /tmp/c2.json /tmp/c3.json     # Sealed Commissions from sim2 runs with OPTS='{"commissions":true}': each letter's fulfilment rate and worth, and how often the seals change the winner
node tools/anatomy.js 2 0 500 /tmp/a.json         # per-turn records of bot games, for FOUNDATIONS.md (FLAT, AUDITS, SEASONS, RELEASE try the experiments)
```

## Publishing

`build.sh` writes the whole game into `index.html` at the top of the repository. GitHub Pages serves it from the `main` branch as-is (Settings → Pages → Deploy from a branch → `main`, `/ (root)`; `.nojekyll` turns off Jekyll), so publishing is: build, commit `index.html`, push.

## Releases

| Version | What changed |
|---|---|
| 1.0-pre | **Charters** (1 December): six more City cards; *Charter N* gives a card you own Rent N (Fair Charter, Letters Patent, Watch House, Sexton's Fee, Common Rights, Assessor's Office), and claimed Rent cards wear a wax seal with their Rent. **The City Folio:** twenty-four cards opened by winning Act III (six of them *tenants*, added 30 November: Tenant N scores N◇ per ● of Rent its rival neighbours charge, and a tenant placed beside a rival's Rent card signs the lease and claims itself, so Rent squares are worth paying for: Pie Stall, Journeymen's Lodge, Garrison Billet, Almshouse, Window Box, Scriveners' Lodging), built around *Rent* (a rival placing a card next to a claimed Rent card pays its Rent in ● on top, and the owner banks 1◇): Market Hall, Counting House, Debtors' Prison, Physic Garden, Paupers' Field; guild cards anyone may claim (Guildhall, Allotments); the City Wall; the Bell Tower; Tavern Row, the Notary, the Bailiff. Measured on 641 bot games; a pixel gate mark; the deed Rentier; on the print-and-play sheets. **Sealed Commissions:** a mode (New game → Modes) that deals every player two secret letters from fourteen patrons, each asking for a shape of Kingdom and worth 5–7◇ when the seals break at the end of the game; only their holder (never the Genius) can read them. Tuned so every letter is fulfilled 30–55% of the time in bot games; on the print-and-play sheets; deeds Patron's Favour and Sealed Fate. **The Lindworm:** a semi-cooperative mode (New game → Modes). An automated dragon hoards ◇ and shows its next omen; after every round its hoard grows and the omen comes true (Scorch burns the leader's finest card). If the hoard reaches the target, or beats every player when the game ends, everyone loses. Strike it for 8● (−5◇ to the hoard); whoever strikes most holds the Slayer's Laurel (+5◇). Bots weigh the risk and strike; measured on ~600 bot games, the Lindworm wins 16% at 2 players, 10% at 3 and 7% at 4. A pixel wyrm flies over the board when it wakes, an ember lane on the race bar, an ember line in the Chronicle, deeds Dragonslayer and A Thin Hoard. The River Folio: twelve cards opened by winning Act II, built around *downstream* (the unbroken run of cards straight south of a card): Mill Race, Water Meadow, Tollhouse, Showboat, Water Clock, Ford Garrison, Silt Barrow, and five Actions (Fire Ship, The Ferry, Bridge Toll, Regatta, Boatman's Coin); a pixel river mark, flowing water on the board, on the print-and-play sheets, the deed Head of the River. Hindsight: the Genius looks back over your turns in the Chronicle. Ask the Genius: against bots, the Genius plans your turn from your seat's fair view and explains it (numbered steps on the board, what the turn gains, the race after the rivals reply, how far behind its next-best idea comes); the Chronicle counts each ask and the deed Own Counsel rewards not asking. Clear marks: a seat shape on every meeple, swatch and race lane, a dash per Chronicle line and a big faint suit on board cards, for colour-blind players; desk sounds for tabs and buttons. The 2-player folio Warmonger measured on 1,520 games (0.85 against 0.90 without the folio, so no card changes), and the simulator now plays with contest on as the game does. War cuts roads: a Ruined card breaks a line (3-player Warmonger with the folio 0.74 → 0.88), shown with a pixel barrier on the board; the folio on the print-and-play sheets. The Pilgrim's Folio: twelve new cards (two a suit) opened by winning Act I, built around the *line* (the unbroken run of cards through a card in its row or column): Pilgrim's Way, Cartographer, Hedgerow, Wayside Inn, Watchfire, Chapter House, the Ossuary Bell, and five Actions (Feast Day, Levy, Vigil, Harvest Moon, Pilgrim's Tale); a pixel waymark on folio cards, lines lit on the board, the deed The Long Road; tuned on 4,191 bot games (the Warmonger is lower with it: next on the list). The City at Dawn: campaign Act III, six quarters held by named Genius champions with pixel portraits, new customs (guest-right, hallowed ground, the audit, Lent, the tourney) and a three-Genius finale at the Margrave's Hall, on a dawn map of the city. The River Towns: campaign Act II, six towns on a moonlit river map, each playing the full game against tactician and warlord bots with a custom of its own (few meeples, the market, Burn, no Swords, a flood of cards, a four-seat finale). The Long Road to the City: a campaign whose Act I teaches one rule at each of six stops against greedy bots, with three stars a stop, measured difficulty and a pixel map of the road. Per-card burns (on trial): every card burns for its own one-time effect, including wards and discounts, with pixel flames. Library, Barrow and Shrine: a Grounds card for every suit (deck 128); cards in the Shrine's peace can't be contested or Cursed. Archetype mastery (ten levels, titles, strategy notes). Reckonings tested on a contestable board and left off (skill gap +18.2 against contest's +24.4). Ability sounds; undo shows the bot moves it takes back. Mausoleum +1◇ for every two buried cards elsewhere (4-player Cryptkeeper 0.65 → 1.00). Ruins crack and Overwhelms crush, each with its own sound. Contest (pay 8● to take a rival's adjacent card), on by default for 2–4 players: skill gap +10 → +24.4 (Genius 73% against a tactician). With it, a Cryptkeeper's buried cards follow it home. Death Ray 9● and 3◇. The Chronicle (each game's story, drawn at its end) and a victory sequence. Sounds and motion for contests and burials; hover lift and breathing legal spaces |
| 0.9 | Burn on trial (once a turn, discard a card for a suit effect); the Genius plans market picks and burns. Market: skill gap +10.9 (level with the base game); Burn: +7.0 (no gain) |
| 0.8 | A sharper Genius: plans like a tactician, judges like one, looks ahead like a Genius (+10 points over a tactician, paired) |
| 0.7 | You'll Regret That can be played from hand (3●: a card next to one of yours makes no ●); no dead cards left |
| 0.6 | The market, on trial (a New game option); paired skill-expression tool; the finding that the Genius needs updating before it can judge rules |
| 0.5 | "Why is this good?" hover hints; Palace 2◇ per Goblet it doesn't own; ticking counters, flying ●, heartbeat chevrons and the Genius's candle. 2-player spread 0.16 |
| 0.4 | Sound and animations (with Sound and Motion settings); Cathedral +1◇ per Sceptre card it doesn't own; Orchard +1◇ per Leaf card in the region; seat handicap by table size; bots play Grounds on purpose; Mausoleum back to 3◇ |
| 0.3 | The Book of Deeds (19 deeds); target 52◇; Mausoleum 4◇ for cards buried under it; its own icon; a safety term for the bots, measured and left off |
| 0.2 | Grounds (Marsh, Battlefield, Crossroads); banking; buying a second claim; a seat handicap for 3+ players; the race bar; Obelisk 6◇; Fountain reworked. Seats even at every table size |
| 0.1 | The fork: separate saves and look; a 116-card deck; the last round; Seat start off; Orchard 3◇ a card; Observatory +10◇ for all six suits; Revenge and Repent playable from hand; Brambles placeable. Archetype spread 0.68 → 0.16 |
