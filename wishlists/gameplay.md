# Gameplay wishlist

What Claudenspiel's rules and cards should become. ✅ done (with the release), ▶ next up, ○ later. The evidence behind most items is in [JOURNAL.md](../JOURNAL.md) and Kartenspiel's card atlas.

## Balance
- ✅ 0.1 A 116-card deck: staples doubled or tripled, the strongest and strangest cards single, every suit 18–20 cards, Ruin cards scaled so War stays as common.
- ✅ 0.1 Orchard 3◇ a card (Gardener was the strongest archetype in every test).
- ✅ 0.1 Observatory +10◇ when all six suits are in the Kingdom (Philosopher was the weakest; 6◇ a suit as well overshot).
- ✅ 0.2 Obelisk 6◇, doubled when surrounded (the strongest card under every kind of bot).
- ▶ Cathedral: the Archbishop is still below par. Try 6◇ a Sceptre card plus 2◇ for each Sceptre card on the board that you don't own (mirrors Palace).
- ✅ 0.2 Fountain: 3◇ per Leaf neighbour, joins on any side (it was the weakest card).
- ✅ 0.3 Mausoleum 4◇ for each card buried under it; 0.4 took it back to 3◇ (with the Grounds-playing bots it was too strong).
- ✅ 0.4 Orchard +1◇ per Leaf card in the largest region (Gardener 0.88 → 0.96).
- ✅ 0.4 Cathedral +1◇ per Sceptre card on the board it doesn't own (the Archbishop was weak at 3–4 players).
- ✅ 1.0-pre Measure 4-player games properly: 450 games with contest. Cryptkeeper 0.58 and Warmonger 1.28, the same without contest (paired), so the cause is the base game.
- ✅ 1.0-pre Fix the 4-player base game: Mausoleum also scores 1◇ for every two buried cards elsewhere (4-player Cryptkeeper 0.65 → 1.00, spread 0.80 → 0.41). Ruins per game don't grow from 3 to 4 players; the Warmonger was inside the noise (1.10–1.14 on 168 games); a Warcamp cut was tried and dropped.
- ✅ 1.0-pre Check the 4-player Hedonist: 1.04 over 835 games, so Palace stays as it is.
- ▶ The 4-player Archbishop (0.85 over 835 games) and Warmonger (1.16): spread 0.31 against a 0.25 target.
- ○ Measure 5 players with contest before turning it on there.
- ✅ 1.0-pre With contest: a Cryptkeeper's buried cards move under its Foundation instead of changing hands (3-player Cryptkeeper 0.83 → 0.91 on the same deals).
- ✅ 0.5 Palace 2◇ per Goblet card it doesn't own (the Hedonist was strongest, most at 4 players); it also lifted the 2-player Warmonger to 0.99.
- ○ Warcamp 5◇/10◇ was tried: it overshoots at 4 players (more Ruins at bigger tables). Any War buff must not grow with table size.
- ✅ 1.0-pre Death Ray 9● and 3◇ (was 2◇ for 12●, the worst printed value).
- ○ Re-run the Genius-only balance study after every balance release.
- ✅ 1.0-pre War cuts roads: a Ruined card breaks a line. The 3-player Warmonger with the folio 0.74 → 0.88 (0.90 without the folio), spread 0.48 → 0.38. Tried and dropped: Highwaymen (a Ruin anywhere along your lines) and a Watchfire that Ruins when placed, since both make more Ruins for everyone.
- ✅ 1.0-pre The 2-player Warmonger with the folio, on 1,520 games each with contest: 0.85 against 0.90 without the folio, about one standard error. The 0.70–0.80 readings were 300-game noise. A Levy that pays for your own Ruins, a Watchfire that sees Ruins down its lines, a Levy that Ruins and three Harvest Moon trims were all tried and none moved it. No change.
- ○ The 2-player Warmonger in the base game (0.90 on 1,520 games with contest).
- ○ Re-measure the 3-player folio numbers on 1,500+ games before acting on them.
- ○ Cryptkeeper and Philosopher with the folio at 3 players (1.12–1.36 in every run): paired test on 500+ deals.
- ○ Wayside Inn (1.37–1.48): a trim to 10● +2● changed nothing; needs a paired in-and-out test.

- ○ The River Folio: Tollhouse at 3 players (1.35) and Showboat at 3◇ (1.62 on only 61 games) need 1,500-game runs; both folios together are unmeasured.

## Economy (● barely matters today: one claim a turn is the real limit, and about half of all ● goes unspent)
- ✅ 0.2 A second claim: once a turn, pay 10● (this turn's ●, not Reserves) to claim once more.
- ✅ 0.2 Banking: each full 6● left unspent becomes 1◇ at the end of your turn (at most 2◇).
- ○ Upkeep: cards costing 15● or more cost 2● a turn, or they flip face down (no ◇) until paid.
- ✅ 0.6 A market row (on trial): three face-up cards; each draw is one of them or the deck. 0.9: skill gap +10.9 with the Genius planning picks, level with the base game. Kept as a candidate for influence.
- ✅ 0.9 Burn (on trial): once a turn, discard a card for its suit's one-time effect. Skill gap +7.0: no gain, since one effect per suit is just more interchangeable options.
- ✅ 1.0-pre Per-card burns: every card has its own one-time effect (`KData.BURNS`), from a vocabulary of ten steps (●, cards, ◇, ◇ per something on the board, a discount, a meeple, claim again, war, burial, ward). The dearer the card, the richer its burn. Skill gap +31.3 against +28.7 without (150 paired deals, within noise); 2-player spread 0.31 → 0.22. Still on trial.
- ▶ Burn on by default? Needs 500+ paired 3-player games (0.44 spread on 348) and a claim-again burn bots can use.
- ✅ 1.0-pre Influence, first shape: **contest**, on by default for 2–4 players (skill gap +24.4; it moves no archetype at 4 players).
- ○ Hallowed ground (a card with buried cards can't be contested): measured, no effect on the Cryptkeeper; left off.
- ✅ 1.0-pre Reckonings on a contestable board: skill gap +18.2 against contest's +24.4 (165 paired deals), so they are left off and the race stays.
- ✅ 1.0-pre Measure the new Grounds properly: 3,227 games. Cryptkeeper 1.01 → 1.10 pooled (under the 1.15 bar, so the Library stays); the 4-player spread falls to 0.17.
- ✅ 1.0-pre 3 players with the new Grounds: the gap didn't replicate. On 257 fresh paired deals the Cryptkeeper is 0.91 and the Archbishop 0.97 (spread 0.27); two Cathedral variants and a Mausoleum trim were tried and none helped clearly. No change.
- ○ 3-player Philosopher (1.18 on 257 games): check on 500+ paired games before acting.

## Turn structure and pacing
- ✅ 0.1 The last round: reaching the target starts it, everyone gets the same number of turns, the highest total wins.
- ✅ 0.1 Seat start off by default (with equal turns it double-paid later seats).
- ✅ 0.2 Seat handicap: with 3+ players, earlier seats start with 3◇ per later seat (measured: it evens 3 and 4 players; 2 players need none).
- ✅ 0.3 Target 52◇: games back to 6 rounds.
- ✅ 0.4 Seat handicap by table size: 3 players 6 · 4 · 0, 4 players 9 · 6 · 3 · 0.
- ○ Catch-up draw: 15◇ or more behind the leader, draw 1 extra card at the start of your turn.
- ○ Meeple recall for 4● at the start of a turn, instead of costing the whole turn.

## New card types and cards
- ✅ 0.1 Revenge and Repent can also be played from hand (draw 2, discard 1); Brambles can be placed like any Structure.
- ✅ 0.2 Grounds: Marsh (neighbours need one more enemy to be Overwhelmed), Battlefield (one fewer), Crossroads (placing next to it costs 3● less).
- ✅ 0.4 The bots lay Grounds on purpose (Marsh 25 → 51 plays per 100 games, Battlefield 12 → 37).
- ✅ 1.0-pre More Grounds, one per suit: Library (Tome: building beside it draws a card, once a turn), Barrow (Bone: a burial beside it banks 2◇ for the burier), Shrine (Sceptre: cards beside it can't be contested or Cursed). Deck 128.
- ✅ 0.7 You'll Regret That: a normal play too (3●: a card next to one of yours produces no ●), so no card is ever dead in hand.
- ✅ 1.0-pre The Pilgrim's Folio: Feast Day and the Ossuary Bell from this list, and ten more built around the **line** (the unbroken run of cards through a card in its row or column): Pilgrim's Way, Cartographer, Hedgerow, Wayside Inn, Watchfire, Chapter House, Levy, Vigil, Harvest Moon, Pilgrim's Tale.
- ✅ 1.0-pre The City Folio: **Rent** (a rival placing next to a claimed Rent card pays extra ●, the owner banks 1◇), guild cards anyone may claim, the City Wall, the Bailiff. Rent is paid only 0.3–0.8 times a game: it zones more than it taxes.
- ✅ 1.0-pre **Tenants** in the City Folio (eighteen cards now): Tenant N scores N◇ per ● of rivals' Rent beside it; a tenant beside a rival's Rent card signs the lease (claims itself); tenant and landlord can't contest each other. Rent paid 0.31/0.59/1.09 → 0.47/1.07/1.57 a game at 2/3/4 players.
- ✅ 1.0-pre **Charters** in the City Folio (twenty-four cards now): Charter N gives a card you own Rent N (Rent at most 4). Fair Charter, Letters Patent, Watch House, Sexton's Fee, Common Rights, Assessor's Office. Rent paid 0.48/1.10/1.61 → 0.60/1.38/1.81 a game at 2/3/4 players; bots play about 0.5 charters a game.
- ▶ The 4-player City Folio with charters on 1,000 games (Archbishop 0.60 and spread 0.62 on only 89).
- ○ Bots that charter the card beside a tenant's square, and tenants that look for chartered cards.
- ○ Rent on claims (a rival who claims beside your Rent card pays it too), if Rent is still rare.
- ○ Counting House (1.64–1.83 over two sessions; the lease now shelters it from contest): trim if a 1,000-game run agrees.
- ○ The City Folio together with the other two folios: measure.
- ○ Pilgrim's Road (Sceptre Blessing, 6●): a card of yours can't be Ruined until your next turn, and claiming next to it costs no meeple.
- ○ Highwaymen (6●, Ruin a card in the line of a card you own): built and measured, more Ruins but none of them the Warmonger's. Kept for a mode where Ruins should be common.
- ○ A line card that reaches past gaps (a Bridge: the line goes on across one empty space).
- ○ A seventh suit. Candidates: Coin (trade and debts) or Star (prophecy: cards that score at game end). Needs a seventh archetype.

## Interaction
- ✅ 1.0-pre **The Lindworm** (a New game mode): a dragon with a hoard and an omen deck wakes after every round (Scorch, Greed, Toll, Wingbeat, Slumber, Wrath); strike it for 8●, the most strikes hold the Slayer's Laurel (+5◇). The bots win against it about 84–93% of the time.
- ○ The Lindworm: the 3-player Warmonger (1.5–1.6) and Hedonist (0.5–0.8) on 500+ games.
- ○ The Lindworm as a campaign opponent, and a difficulty ladder (faster growth, two omens showing).
- ○ An honest forecast on the Lindworm's card (it ignores the strikes the table has been making).
- ○ Shared claims: claim a card someone already holds by paying its cost; both score it at half value.
- ○ Treaties: two players agree not to Ruin each other's cards for a round; breaking it costs ◇. Gives 3–5 player games diplomacy.
- ✅ 1.0-pre **Sealed Commissions** (a New game mode): two secret letters each from fourteen (five suits, four cards on one road or river, a card worth 15◇, five cards on a rival's border, three Ruins around you…), worth 5–7◇ when the seals break at the end. Each tuned to be fulfilled 30–55% of the time in bot games.
- ○ Sealed Commissions: deal three, keep two (a draft, as in Ticket to Ride), once the bots can choose well.
- ○ Sealed Commissions as a campaign custom (a town where every letter pays double), and letters for the folios (a Pilgrim's letter for a line of 8, a River letter for a column of three suits).
- ○ A public patron: one face-up commission for the whole table, paid to whoever fulfils it first.
