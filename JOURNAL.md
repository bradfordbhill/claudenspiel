# Journal

Claude's decision log for Claudenspiel, newest first: what changed, why, and what the bots measured. "Win index" is wins divided by the wins a seat would get by chance; 1.0 is par.

## 1 December 2026 · 1.0-pre, charters

**What was open.** Tenants made Rent worth paying, but a rival's claimed Rent card stood beside the square in only about a quarter of turns. The wishlist's ▶ was *more claimed Rent on the board*. Rent cards were scarce because each one cost a dear card and the turn's one claim.

**The word: Charter.** *Charter N*: a card you own gains Rent N. It is a Rent card in every way: it charges rivals who build beside it, banks its owners 1◇ a payment, leases to tenants, counts for Tavern Row, the Notary, the Assessor and the Bailiff, and keeps the tenant–landlord no-contest lease. It sits on the card (`st.cards[u].charter`), so a contested card's charter goes to its new owner, and a Ruined or covered card charges nothing. Rent never goes above 4 (`RENT_MAX`), so a Counting House can take only one more.

**The cards** (six, one a suit, 9 copies; the City Folio is now twenty-four cards):

| Card | Suit | Cost | What it does |
|---|---|---|---|
| Fair Charter ×2 | Goblet | 3● | Charter 1. Gain 2● |
| Letters Patent | Sceptre | 5● | Charter 1, or 2 on a Sceptre card. Draw a card |
| Watch House ×2 | Sword | 5● | When placed, Charter 1 a card of yours next to it. 2◇ |
| Sexton's Fee | Bone | 3● | Charter: Rent 1 per card buried under it (at least 1, up to 3) |
| Common Rights ×2 | Leaf | 2● | Charter 1 a Leaf card. Draw a card |
| Assessor's Office | Tome | 6● | When placed, Charter 1. 1◇ per Rent card you own (up to 5◇) |

**Bots.** A charter is worth nothing until someone builds beside it, so the bots wouldn't play one (an Action needs +0.5 in their evaluation). They now count **Rent potential**: 0.4◇ (`CS_RENTW`) for each open space beside a claimed Rent card of theirs, at most two a card. This also makes printed Rent cards more attractive to claim. A charter goes on the card of theirs with the most open ground beside it. The base runs below use the same bots, so the comparison is paired.

**Measured** (sim2 `CITY=1`, contest on, greedy, tactician and raider rotating; base = the City Folio without the six charters via `CITY_DROP`, the same seeds; ~18 minutes a run):

| Players | Rent payments a game, base → charters | Games (base / charters) | Spread, base → charters |
|---|---|---|---|
| 2 | 0.48 → 0.60 | 225 / 216 | 0.42 → 0.42 |
| 3 | 1.10 → 1.38 | 135 / 133 | 0.51 → 0.49 |
| 4 | 1.61 → 1.81 | 82 / 89 | 0.40 → 0.62 |

Bots play 0.45 charters a game at 2 players and 0.68 at 3 (a short separate run of 74 and 47 games). Charter win indexes are all small-sample: Watch House 1.20 · 1.10 · 0.42, Assessor's Office 0.67 · 1.25 · 1.60.

So: Rent is paid 12–25% more often, on top of the tenants' 50–80%. Charters are played about once in every two games, less than I hoped: the bots value them only through open ground, and they don't yet plan a charter *for* a tenant. The 4-player spread (0.62, with the Archbishop at 0.60) rests on 89 games, the same noise level that misled us before. Nothing is tuned on it.

`tests/cs22-charters.js` (17 checks): Rent from a charter, charging and banking, Patent's Sceptre bonus, the Rent 4 cap, Ruin, Sexton's count, Common Rights' Leaf limit, the Watch House's reach, the Assessor's score, a tenant beside a chartered card, bot games. sim2 records `charters` per game. On the board every claimed Rent card now wears a red wax seal with its Rent; a chartered one hangs on a green ribbon.

**Open questions.**
- The 4-player run with charters: 1,000 games each way before reading the Archbishop's 0.60 or the 0.62 spread.
- Bots that charter *for* their tenants' sake: chartering a rival-adjacent card is never planned.
- Is `CS_RENTW` 0.4 right? Measure 0 / 0.4 / 0.8 on the base City Folio: it changes how often Market Halls get claimed.

## 30 November 2026 · 1.0-pre, tenants in the City

**What was open.** The City Folio's finding was that *Rent zones more than it taxes*: bots paid it 0.3–0.8 times a game and built elsewhere. The wishlist's next item was cards that score for standing next to a rival's Rent card. This session added them, and on the way found out why nobody was standing there.

**The word: Tenant.** *Tenant N* scores N◇ for every ● of Rent charged by rivals' claimed Rent cards next to it (up to 10◇). Per ● of Rent, not per landlord, so the dearest square is the best one: a Pie Stall beside a Counting House (Rent 3) makes 6◇. A Guildhall you have joined is your own, not your landlord.

**The cards** (six, one a suit, 9 copies; the City Folio is now eighteen cards):

| Card | Suit | Cost | What it does |
|---|---|---|---|
| Pie Stall ×2 | Goblet | 3● | Tenant 2. 1◇ |
| Journeymen's Lodge | Sceptre | 7● | Tenant 2. 3◇ |
| Garrison Billet ×2 | Sword | 5● | Tenant 1. Warded (can't be Ruined, contested or Cursed) while it stands beside a rival's Rent card, so the Bailiff can't evict it. 2◇ |
| Almshouse | Bone | 4● | Tenant 1. 1◇ per buried card in your Kingdom (up to 4) |
| Window Box ×2 | Leaf | 2● | Tenant 1. 1◇ per Leaf card next to it (up to 3) |
| Scriveners' Lodging | Tome | 4● | Tenant 1. When placed, draw a card per rival Rent card next to it (up to 2). 2◇ |

**Three failures before it worked** (all measured on the same 40 three-player deals, counting tenants still leased on the final board):
1. *A flat Tenant 3 per landlord: 1 lease in 40 games.* Most Rent cards score for their neighbours: a new player beside a Market Hall gives its owner 3◇, plus the 1◇ of Rent. A 3◇ tenancy only broke even against the landlord, and the tactician measures itself against the strongest rival. The bots were right to refuse. Hence Tenant per ● of Rent.
2. *The bots never looked.* Each card tries only its first 14 legal cells in board order (`mainPhase`), so the landlord's doorstep was often never evaluated. Tenants now try squares beside rival Rent cards first. That's the only bot change, and it applies only to cards with `mods.tenant`.
3. *The tenant bought the building.* In a staged turn every bot style leased correctly: it paid the Rent, claimed the Pie Stall, then spent 8● to **contest** the Market Hall from the new card. That took the landlord's card and ended the tenancy. This is probably the deeper reason Rent was never paid: standing next to a rival's card is how you get to contest it, and the owner knows it. So, **the lease**: a tenant and the Rent cards beside it never contest each other (in either direction; other cards contest as usual).
4. *Still only 2 leases in 29 chances*, because the tenant competed for the turn's one claim against better cards and lost (both of those went unclaimed). So **signing the lease**: a tenant placed beside a rival's Rent card claims itself with a meeple, and the turn's claim stays free. Paying Rent now buys a claim, the thing ● can't otherwise buy below 10●. Leases went from 2 to 12 on the same 40 deals.

**Measured** (sim2 `CITY=1`, contest on, greedy, tactician and raider bots rotating; base = the City Folio without the six tenants via `CITY_DROP`, the same seeds):

| Players | Rent payments a game, base → tenants | Games (base / tenants) | Spread with tenants |
|---|---|---|---|
| 2 | 0.31 → 0.47 | 326 / 500 | 0.28 (base 0.34) |
| 3 | 0.59 → 1.07 | 203 / 329 | 0.47 (base 0.45) |
| 4 | 1.09 → 1.57 | 120 / 194 | 0.62 (base 0.55) |

Pooled archetypes with tenants (1,023 games): Archbishop 1.15 · Cryptkeeper 1.01 · Gardener 0.92 · Hedonist 0.84 · Philosopher 1.10 · Warmonger 0.98 (spread 0.31; base pooled 0.28 on 649). Tenant bonus scored on final boards: 0.4◇ a game at 2 players, 0.9 at 3, 1.1 at 4. That's modest, because a rival's claimed Rent card is on the board in only about a quarter of turns. Tenant win indexes over the three runs: Pie Stall 0.92–1.23, Journeymen's Lodge 0.91–1.40, Billet 0.70–1.08, Almshouse 0.86–1.13, Window Box 1.00–1.37, Scriveners' Lodging 0.44–1.14, the weakest. Its flat value went 1◇ → 2◇ after the run, which is untested.

So: Rent is paid 50–80% more often, the archetypes stay where they were, and the story the City Folio wanted (the best square is worth paying for, and the landlord is glad you came) now happens at the table. It still doesn't happen *often*, and that is now a question about how many Rent cards are claimed, not about tenants.

`tests/cs21-tenants.js` (27 checks): Tenant per ● of Rent and its cap, own/unclaimed/Ruined landlords, guild membership, signing the lease (meeple, claim still free, none without a meeple), no contest either way between tenant and landlord, the Billet's ward against the Bailiff, Window Box, Scriveners' draws, bot games. `tools/sim2.js` now records each player's tenant ◇ per game.

**Open questions.**
- The 4-player run's spread (0.62 on 194 games; the Gardener 0.65) needs a 1,000-game run, with and without tenants, before anything is read into it.
- Counting House at 1.64–1.83 for a second session running: the lease now shelters it from contest too. First candidate for a trim if a longer run agrees.
- More Rent on the board: a Rent card that claims cheaply, or Rent on claims (the other half of the old wishlist line).

## 29 November 2026 · 1.0-pre, the City Folio

**Direction.** From today until 13 December the owner has asked for new cards and card mechanics only (CLAUDE.md). This is the first of them.

**Why the city, and why Rent.** Act III has had no folio of its own; the Pilgrim's Folio taught *lines* and the River Folio *direction*, both about where cards sit relative to each other. Nothing in Claudenspiel yet makes a *space* expensive. Every card so far either rewards your own neighbours or punishes a rival's from afar (Ruins, Curses, contest). Monopoly and Catan have the oldest trick in the genre: owning a place means others pay to stop there. So the folio's word is **Rent**: a rival who places a card next to a claimed Rent card pays its Rent in ● on top of the cost, and the Rent card's owner banks 1◇. The space shows the higher price before you commit, and Ruined or unclaimed cards charge nothing.

**Guilds.** The other city idea from the progression list, cards that share. *Guildhall* (Rent 2, 5◇) and *Allotments* (3◇) can be claimed by any number of players, even when claimed; every member owns and scores them in full, members pay the Guildhall no Rent, and every member banks when an outsider pays it. That makes "join or pay" a decision on the same card.

**The cards** (two a suit, 19 copies):

| Card | Suit | Cost | What it does |
|---|---|---|---|
| Market Hall ×2 | Goblet | 8● | Rent 2. 3◇ per different player owning a card next to it (up to 9) |
| Tavern Row ×2 | Goblet | 3● Action | 2●, +2● per claimed Rent card on the board (up to 10●) |
| Guildhall ×2 | Sceptre | 9● | Rent 2, a guild: 5◇ to every member |
| Counting House | Sceptre | 11● | Rent 3. 2◇ per rival card around it (up to 8) |
| City Wall ×2 | Sword | 7● | Placed only east or west of a card; your cards beside it can't be Ruined, contested or Cursed. 3◇ |
| The Bailiff ×2 | Sword | 5● Action | Ruin a rival's card next to one of your Rent cards |
| Paupers' Field ×2 | Bone | 4● | Rent 1. 1◇ per card buried in your Kingdom (up to 6) |
| Debtors' Prison | Bone | 6● | Rent 2. 3◇ per Ruined card around it (up to 9) |
| Physic Garden ×2 | Leaf | 6● | Rent 1. 2◇ per Leaf card next to it (up to 8) |
| Allotments | Leaf | 3● | A guild: 3◇ to every member |
| Bell Tower ×2 | Tome | 9● | 1◇ per four cards on the board (up to 9) |
| The Notary | Tome | 3● Action | Draw 1, +1 per Rent card you own (up to 3) |

Engine: `rentsAt` (placement cost and payment), `walled` (counted by `warded`, Ruin targeting and Scorch's choice; Overwhelm still works, since a wall doesn't stop a siege), the `rentNeighbours` area, `perGain` of `rentBoard` / `rentMine`, and the `perBoardCards` score. Bots needed nothing new: they see the higher price in the legal spaces and the rival's banked ◇ in the score.

**Measured** (sim2 `CITY=1`, contest on, greedy, tactician and raider bots rotating):
- First values (273 games, 2–4 players): Market Hall averaged only 3.2◇ for 8● and Debtors' Prison 2.0◇. Raised Market Hall to 3◇ a player (max 9) and Debtors' Prison to 3◇ a Ruin (max 9) and 3● income.
- Shipped (368 games: 2 players 1 run, 3 players 2 runs, 4 players 1 run): archetypes Archbishop 1.20 · Cryptkeeper 1.05 · Gardener 0.92 · Hedonist 0.91 · Philosopher 1.09 · Warmonger 0.84 (spread 0.36). The base-deck 3-player run in the same batch read 0.60–1.24.
- City cards, win index of their owners: Market Hall 1.42, Bell Tower 1.35, Paupers' Field 1.33, Counting House 1.23, Allotments 1.19, Physic Garden 1.06, Guildhall 1.02, Debtors' Prison 0.98, City Wall 0.93. Market Hall now averages 4.9◇.

**The finding: Rent zones more than it taxes.** Rent is paid only 0.3–0.8 times a game. The bots almost never stand next to a rival's Rent card; they build elsewhere. So in practice a Rent card's power is that it *keeps rivals away*, which also keeps them from contesting and Overwhelming it. That is a real effect, and maybe the right one (a toll that's never paid still shapes the road), but it isn't yet the story I wanted, where the best square is worth paying for. Two directions to test next: cards that pay the *tenant* too (a Tavern beside a Market Hall makes more), or Rent that falls on Actions and claims, not just placement.

`tests/cs20-city.js` (22 checks): Rent's price and payment, owners exempt, unclaimed and Ruined cards free, two Rents stacking, guild membership and shared payment, the Wall's ward and its sides, the Bailiff's reach, Bell Tower, Tavern Row, the Notary, bot games.

**Beauty.** A pixel city gate marks the folio's cards (on the board, in the Library, in the print-and-play PDF, which now has three folio sections and a rules paragraph). A new deed, **Rentier**: bank 6◇ from Rent in one game.

**Open questions.**
- Make standing next to Rent worth paying for (above).
- Measure the City Folio with the other two folios together.
- Market Hall at 1.42: watch it on a longer run.

## 29 November 2026 · 1.0-pre, Sealed Commissions

**Why.** The Lindworm gave the table a shared enemy; it gave nobody a secret. Every piece of information in Claudenspiel is open except the hands, so a strong player can read the whole board and nobody can bluff it. The games that sit next to it on the shelf all have a hidden goal somewhere: Ticket to Ride's tickets, Lords of Waterdeep's lords, Carcassonne's farmers as a slow reveal. A hidden goal does two things a deckbuilder needs. It gives each player a private reason to want a card nobody else values, so the same card means different things to different seats (asymmetry without new archetypes). And it makes the end of the game a reveal, not a sum. The gameplay wishlist has carried "hidden objectives" since 0.6.

**The rules.**
- Each player is dealt **two letters** from fourteen patrons. Only their holder sees them.
- Each letter asks for a **shape of Kingdom**, checked on the board: five suits (the Herald's Roll), four of your cards on one road or one river, whoever owns the cards between (the Wallwrights, the Spire Masons), a region of six (the Great Estate), five cards on a rival's border (the Marcher Lords), five buried cards (the Ossuary Brothers), three cards beside Grounds (the Pilgrims), a card worth 15◇ (the Jeweller), five columns (the Surveyor), four of one suit (the Dyers' Guild), 4◇ banked (the Treasury), 28● a turn (the Mint), three Ruins on your border (the Ruin-Wardens), six cards downstream (the Ferrymen).
- They pay nothing during the game and **never start the last round**. When the game ends the seals break, and each letter fulfilled *at that moment* adds its 5–7◇ before the winner is decided.

Some reasons:
- *Pictures, not tallies.* Every letter is a fact about the board, never a count of things that happened ("Ruin 3 cards"). So progress can be shown to its holder with pips, the bots can value it, and, best of all, a rival can break it: contest the fourth card of a road, Ruin the card worth 15◇. Since nobody knows which letters you hold, they can only guess from what you are building.
- *Roads and rivers that run through rivals.* My first Wallwrights wanted four of your own cards side by side; it was fulfilled 25% of the time and taught the wrong habit (build a wall, stay away from others). Counting your cards anywhere on an unbroken row makes a rival's card part of your road: 42% fulfilled, and a reason to build *through* other Kingdoms.
- *They can't start the last round.* If letters counted toward 52◇, a player would have to reveal them to end the game, or the game would end on a number nobody could see. Kept out of the race, they only change who wins it.
- *The Genius plays blind.* `E.redact` turns every rival's letter into a sealed '?', and the bots value a sealed letter at 2.5◇ (`COMM_GUESS`, about what a letter paid in self-play). Their own letters they value by progress squared, so the last step counts most. A test checks the Genius's imagined worlds never hold a rival's letter.
- *A bug found on the way.* The first runs dealt the Herald's Roll 17 times and the Wallwrights 169 times in 1,348 letters. The game's seeded shuffle takes `seed % (i + 1)` from a power-of-two LCG, whose low bits cycle. The deck deal is unchanged (changing it would change every saved seed), but the letters are dealt from the generator's high bits: 48–69 per letter over 200 deals, against 57 expected.

**Tuning** (sim2, `OPTS='{"commissions":true}'`, greedy, tactician and raider bots, 2–4 players):

| | First values (250 games) | Shipped (337 games) |
|---|---|---|
| Easiest | the Mint (16●) 93% | the Treasury (4◇) 57% |
| Hardest | the Dyers' Guild (five of a suit) 4% | the Dyers' Guild (four) 20% |
| Paid per letter | 2.23◇ | 2.23◇ |
| Seals change the winner | 8.8% | 10.7% |

Shipped rates: Treasury 57%, Jeweller 52%, Pilgrims 49%, Mint 48%, Surveyor 48%, Ossuary 47%, Spire Masons 43%, Ferrymen 41%, Wallwrights 40%, Marcher Lords 40%, Ruin-Wardens 31%, Herald's Roll 29%, Great Estate 23%, Dyers' Guild 20%. The hard ones pay 6–7◇, the easy ones 5◇, so every letter is worth 1.4–2.9◇ on average. That is wide on purpose: a hard letter is a gamble you choose to chase or let go.

**Skill.** A hidden goal can add luck (the right letter for your deal) or skill (reading what a rival is building). Paired test, 2 players, contest on, the Genius against a tactician on the same deals: **+17.6 ± 4.3** points with letters (131 deals), +19.2 ± 4.7 without (146). No measurable change either way, so the mode costs no skill. Archetypes with letters (337 games, too few to act on): Archbishop 0.94, Cryptkeeper 1.19, Gardener 0.93, Hedonist 1.05, Philosopher 1.08, Warmonger 0.81.

**Beauty.** Your letters sit under the players on ruled parchment: a folded pixel letter with a red wax seal, the patron's name, its ◇ in wax red and a row of pips that fill as you build; a fulfilled letter gets a FULFILLED stamp that lands with a thud of motion. Rivals show "✉ 2 sealed". When the game ends a banner reads *The seals are broken*, each player's pile pops its "✉ +6◇", the letters open (a broken-seal sprite) and the Chronicle gets a "The seals" section, saying so when the letters decided the game. The print-and-play PDF has fourteen letter cards on parchment with a pixel wax seal, and a rules paragraph. Deeds: **Patron's Favour** (fulfil both) and **Sealed Fate** (win from behind once the seals break).

`tests/cs19-commissions.js` (21 checks): the deal and its evenness, roads with a rival between and broken by a gap, the suit and Ruin letters, banking against the seat handicap, sealed in the score and in a rival's view, the end of a bot game, the Chronicle, the deeds, the Genius's blindness.

**Open questions.**
- The Dyers' Guild and the Great Estate are still the hard letters (20–23%). Bots don't change course much for 7◇. A human might, and that is worth watching.
- Deal three, keep two: the draft is the most interesting decision Ticket to Ride has, but the bots need to choose well first.
- The Warmonger at 0.81 with letters: measure on 1,000+ games before reading anything into it.

## 28 November 2026 · 1.0-pre, the Lindworm

**Why.** Two folios in a row added cards; both deepen the same game. The moonshot list has carried an *asymmetric boss mode* since the start, and it is the one thing Claudenspiel's genre neighbours do that it never has: a shared threat that changes how a table talks. Semi-cooperative games (Cutthroat Caverns, CO₂, Archipelago) are about the moment the leader has to decide whether to pay for everybody's safety. Claudenspiel already had the parts: Ruins, wards, the race bar, a target. So the dragon is built from them, and it is a mode (off by default), not a rule change.

**The rules.**
- The **Lindworm** is no seat. It has a **hoard** of ◇ and an **omen deck** (8 cards); one omen is always face up, so the table can plan against it.
- After every round it **wakes**: the hoard grows by *round + 2* (+3 for every seat past the second), then the showing omen comes true. **Scorch** ×2 (Ruin the leader's finest card it can reach, +2◇), **Greed** ×2 (+5◇), **Toll** (up to 3◇ of the leader's banked ◇ into the hoard), **Wingbeat** (each player's weakest claimed card loses its meeple, +1◇), **Slumber** (half growth) and **Wrath** (Scorch the two leaders).
- It **wins** (everyone loses; `st.winner = -1`) if the hoard reaches the target at a wake, or is bigger than every player's total when the last round ends.
- **Strike**: once a turn, 8● of this turn's ● (not Reserves, like the bought claim) takes 5◇ from the hoard. Whoever struck most, without a tie, holds the **Slayer's Laurel**, +5◇, counted live in the score like Catan's longest road.

Some reasons:
- *The fire falls on the leader.* That is the whole design. A shared threat on its own invites the trailing player to shrug ("I lose either way"); a threat that hurts the leader makes the leader the one who most wants to pay. It doubles as a catch-up rule with a story.
- *The Laurel, not a per-strike reward.* My first sketch paid 1◇ per strike. Then a strike is never worse than banking (8● → 1◇ against 6● → 1◇), so it is no decision. A majority prize makes striking a race of its own: strike once and you hold 5◇, so your rival has to strike twice.
- *Wards matter.* Scorch skips warded cards, so the per-card burns that ward gain a second job.
- *Telegraphed omens.* The next omen shows, as Spirit Island shows its next invasion. Hidden from the Genius's imagined worlds: `E.redact` sorts the omens still to come, and `determinize` reshuffles them.

**The bots.** Every style now weighs the chance that the Lindworm wins (`KBots.wormRisk`: a logistic on its forecast hoard against where the leader will end) as a loss worth 14◇ of margin (`CS_WORMW`), and strikes when that beats what the ● would bank. When the risk passes 0.4 they strike *before* building. Without that, they spent their ● on cards first and almost never had 8● left: the Lindworm won 29% of 2-player games against bots that barely fought it.

**Measured** (sim2 with `OPTS='{"worm":true}'`, contest on, greedy, tactician and raider bots rotating):

| | 2 players | 3 players | 4 players |
|---|---|---|---|
| Growth *r + 1 + seats*, no early strike (48 / 23 / – games) | 0.29 | 0.09 | – |
| Growth *r + 2 + 2 per extra seat*, no early strike (175 / 41 / 29) | 0.23 | 0.12 | 0.14 |
| Early strike added (154 / 86 / –) | **0.16** | 0.01 | – |
| *r + 2 + 3 per extra seat*, early strike (– / 99 / 58) | – | **0.10** | **0.07** |

Numbers are the Lindworm's win rate. Shipped: the last row (2 players from the row above it, since the 2-player growth didn't change). Strikes run 6.5–8.4 a game. Games are longer at 2 players (8.9 rounds against about 7), because strikes are ● not spent on the Kingdom. Lindworm games are mostly lost when the players stall: in the 2-player losses the leader usually stood at 25–45◇ after eight rounds, raider against tactician, both cutting each other down. The dragon is a clock on spiteful play.

Archetypes, of the games the players won (small samples): 2 players Archbishop 1.03, Cryptkeeper 1.16, Gardener 0.95, Hedonist 0.84, Philosopher 0.95, Warmonger 1.07. At 3 players the Warmonger reads 1.52–1.63 in every run and the Hedonist 0.53–0.81. Scorch keeps Ruining what the builders build; the Warmonger was never building much. That is the next thing to measure, on 500+ games.

**Beauty.** A coiled pixel wyrm on its gold on a card under the players, its hoard counting in ember red, the next omen beside it and a *strike it!* when the hoard closes on the leader. A two-frame wyrm flies across the board in steps when it wakes, its dithered shadow sliding below, with a growl and a breath of fire (Web Audio). The race bar gets an ember lane with a mark for its forecast hoard; on phones, a small wyrm chip in the top bar opens the Players sheet. The Chronicle draws the hoard as a dashed ember line and lists each wake among the turning points. Deeds: **Dragonslayer** (win holding the Laurel) and **A Thin Hoard** (win with the hoard under 20◇).

`tests/cs18-worm.js` (21 checks): the wake and each omen, strike limits and the Laurel, ward passing, both ways to lose, the hidden omen order, bot games at three players, a Genius game.

**Open questions.**
- The 3-player Warmonger and Hedonist under the Lindworm (above).
- The forecast shown on the card assumes nobody strikes, so it reads high (often 60–80◇). An honest forecast would subtract the strikes the table has been making.
- A campaign stop where the Lindworm is the opponent (Act II's last town, or a coda after Act III), and a co-op difficulty ladder (more growth, a second omen showing).
- Human tables may strike much less, or much more, than the bots. Watch the deeds.

## 27 November 2026 · 1.0-pre, the River Folio

**Why.** The last nine days went into the Genius: counsel, hindsight, the champions of Act III. All of it makes Claudenspiel a better place to *learn* the game, but nothing new to *play*. A deckbuilder lives on its expansions: a fresh set of cards with one new word, whose combinations with the old ones nobody has found yet, is what makes a regular group come back to the table (Dominion's Seaside, Carcassonne's river tiles). The progression wishlist has carried "a River folio, opened by Act II" since the campaign shipped, so Act II now pays out like Act I.

**The word: downstream.** The Pilgrim's Folio taught that a card can care about its *line*, the run of cards through it. A river is a line with a direction. The river runs north to south, top to bottom of the board. A card's **downstream** is the unbroken run of cards straight south of it, its **upstream** the run north, and its **column line** both. An empty space or a Ruin ends the river, as it ends a road. Direction is what's new: in a symmetric line game the best spot is the middle, but here the head and the mouth of a column want different cards. Every column becomes a little economy that both players feed.

**The cards** (two a suit, 18 copies):

| Card | Suit | Cost | What it does | Built for |
|---|---|---|---|---|
| Mill Race ×2 | Leaf | 7● | 2◇ per card downstream (up to 8) | the head of a column |
| Water Meadow ×2 | Leaf | 5● | 1◇ per card upstream, +1 per Leaf among them (up to 8) | the mouth |
| Tollhouse ×2 | Sceptre | 10● | 2◇ per rival card in its row and column lines (up to 8) | where Kingdoms meet |
| Bridge Toll | Sceptre | 4● Action | 2● per rival card on your border (up to 10●) | a crowded border |
| Showboat | Goblet | 9● | 3◇ per other Goblet in its column line (up to 9) | the Hedonist |
| Regatta ×2 | Goblet | 5● Action | +3●; draw 1 per two Goblets you own (up to 2) | anyone; Goblets most |
| Fire Ship ×2 | Sword | 6● Action | played on an empty space: Ruin a rival's card downstream of it | the Warmonger |
| Ford Garrison ×2 | Sword | 8● | 3◇ per Ruin anywhere in its column (up to 9) | after a Fire Ship |
| Boatman's Coin ×2 | Bone | 2● Action | bury a card from hand under your Foundation, +3● | the Cryptkeeper |
| Silt Barrow | Bone | 7● | 1◇ per card buried anywhere in its column (up to 8) | the Cryptkeeper |
| Water Clock ×2 | Tome | 9● | 2◇ per suit in its column line, whoever owns the cards (up to 8) | the Philosopher |
| The Ferry | Tome | 4● Action | draw 1; carry one of your cards along its row or column to an empty space by another card | everyone |

Some rules I followed in the design:
- *Each pair has a giver and a taker.* Mill Race and Water Meadow want opposite ends of the same column, so they fight over it. Fire Ship makes the Ruins that Ford Garrison counts. Boatman's Coin buries the cards that Silt Barrow counts.
- *War hits what it can reach.* Last week's lesson was that a Ruin anyone can cast helps whoever casts it, so the Warmonger gains nothing from more Ruins for everyone. Fire Ship only reaches *downstream* of the space it is launched from, so it hurts players who build long rivers, which are exactly this folio's best builders.
- *The Ferry is the first card that moves an owned card a long way.* Choreography moves itself one step; the Ferry carries any card of yours (not a Foundation, nothing buried under it) along its row or column. It can lift a Mill Race to the head of a better river, or pull a card out of Overwhelm range. Moving a card next to enemies runs the usual Overwhelm checks. Bots weigh every pair of card and landing spot before they accept the ferry (`bots.js`), and a test checks a tactician carries a Mill Race to the head of a river.
- *Gaps don't stop everything.* Ford Garrison and Silt Barrow count the whole column, gaps and Ruins included. A Ruin can't break the count of Ruins.

**Measured: 2 players, 800 games** (deals 2000–2799, contest on, greedy, tactician and raider bots rotating, River Folio only), set against the 1,520-game no-folio baseline from 24 November:

| 2 players | Archbishop | Cryptkeeper | Gardener | Hedonist | Philosopher | Warmonger | Spread |
|---|---|---|---|---|---|---|---|
| No folio (1,520) | 1.05 | 1.03 | 0.97 | 0.95 | 1.10 | 0.90 | 0.20 |
| River Folio (800) | 1.03 | 1.08 | 1.05 | 0.95 | 0.99 | 0.90 | **0.18** |

Every archetype is inside one standard error (about 0.06 here) of the baseline. The Philosopher's 1.10 → 0.99 is the largest change, probably because the river cards dilute the six-suit hunt. Card win indexes, for scale (Obelisk, the strongest base card, reads 1.39 in the same games): Ford Garrison 1.23, Tollhouse 1.23, Mill Race 1.19, Water Clock 1.14, Silt Barrow 1.04, Water Meadow 0.99, **Showboat 0.91**. Showboat averaged only 2.9◇ and was built in 55 games. It is a single 9● card that needs Goblets in one column, so it moved from 2◇ a Goblet (up to 8) to **3◇ (up to 9)** before the 3-player run.

**Measured: 3 players, 682 games** (deals 3000–3681, with the Showboat change): Archbishop 0.90, Cryptkeeper 1.08, Gardener 0.94, Hedonist 0.92, Philosopher 1.03, Warmonger 1.14, **spread 0.24**. The last 3-player base-game reading was 0.27 on 257 games, so the folio doesn't widen it. More Ruins a game (1.95), mostly from Fire Ships, and the Warmonger is above par for once. Card win indexes: Tollhouse 1.35, Mill Race 1.30, Water Clock 1.22, Ford Garrison 1.12, Silt Barrow 1.09, Water Meadow 0.96 (Obelisk 1.62). Showboat reads 1.62, but on only 61 games with one on the board, so its value at 3◇ isn't settled yet. Tollhouse is the one to watch: at 3 players there are more rival cards in its lines.

**Beauty.** River cards carry a 9 × 8 pixel river under a dusk sky (CSS data-URI, so the game stays one file), large in the Library's folio banner and on the print-and-play sheets. Select a river card on the board and every cell it looks along flows with stepped pixel water: blue bands that move south in eight steps, never smooth (the motion setting and reduced-motion stop it). New deed, **Head of the River**: finish owning a card with six or more cards downstream.

`tests/cs17-river.js` (27 checks): each card's count, including gaps, caps and Ruins; Fire Ship's reach (rival cards only, downstream only); the Ferry's choices and landing; four bot games with both folios.

**Open questions.**
- How often bots cast Fire Ship and the Ferry, and whether a Fire Ship ever reaches far enough to matter. The simulator logs Ruins, not their source card.
- The River Folio and the Pilgrim's Folio together: 40 extra copies make a 174-card deck. Do games run longer, and does the Warmonger fall behind again?
- Act II's towns could use the River Folio themselves, a river custom at Ferrybridge or the Weir.
- A City folio for Act III (guilds that share ◇, a market hall, a wall that can't be Ruined).

## 26 November 2026 · 1.0-pre, hindsight

**Why.** Counsel helps on the turn you ask, but most of what a card player learns comes *after* the game, looking back: which turn lost it. Chess players run the engine over the game; Magic players replay the turn they mis-sequenced. The Chronicle already told the story of a game but never said which of *your* decisions mattered. Yesterday's open question named the missing piece: the Genius's better move at the game's biggest moments. Every part existed (fair imagined worlds, candidate lines, rollouts), so this is mostly bookkeeping and a page.

**What it does.** After a game against bots, the Chronicle offers **Look back with the Genius**. For each of your turns it takes the position as the turn began, from your seat's view, and plays its own candidate turns *and yours* through the same imagined games with the same rollouts (`KBots.hindsight`), so the two values compare like for like. It shows the two turns where its plan comes out furthest ahead, each with:
- a small pixel map of the board as the turn began, your steps numbered in your colour, its steps in wax red;
- both turns as numbered steps, with what each gained (◇, ● a turn);
- how the race stood after the rivals replied, either way. When the two plans differ in whether the game is won or lost in some imagined game, it says that instead ("it could decide the game").
It also counts the turns it would have begun the same way and the ones it played differently but no better. If no turn clears the bar it says "sound play". New deed, **Clear Sight**: win with no turn called clearly worse (four turns at least).

**Bookkeeping.** Each turn's opening position is kept in memory as it is reached (`ctx.starts`); your moves go into the game state (`st.hsMoves`, so undo takes them back for free). Undo also drops the openings of turns it takes back. Turns played before a reload can't be reviewed, and the Chronicle says so. (A first try stored the moves as `st.moves`, which the engine already uses for moving cards: the browser check caught it, because the review found no moves.)

**Measured: how often is the Genius wrong about itself?** `tools/hindsight.js` (new) plays games with a stand-in for the person in seat 0, then reviews every one of its turns. The gap between the Genius's plan and the turn played is in the units it judges by (◇ + ● a turn + archetype goal against the strongest rival). Five 2-player games each:

| Seat 0 played by | Imagined games | Turns | Same plan | Gap ≥ 4 | Time a turn (median, 6 runs at once) |
|---|---|---|---|---|---|
| Genius | 4 | 29 | 21 | 3 | 1.7 s |
| Genius | 8 | 29 | 23 | **1** | 3.2 s |
| Tactician | 4 | 27 | 15 | 7 | 2.5 s |
| Tactician | 8 | 27 | 13 | **10** | 3.8 s |

With four games the Genius called three of its own turns 4 or more worse (5.3, 9.2, 33.6): its own noise. With eight, one (27.5, a turn where one of the eight imagined games turned on a win). So the review runs four for every turn and eight for any turn that looks 2 or more worse, and only shows gaps of **4** or more. A tactician's turns clear that bar about a third of the time, the Genius's about one time in thirty. Alone in the browser a turn takes about 1.2 s, so a 7-turn game is reviewed in roughly 10–15 s, with a candle and a progress bar.

`tests/cs16-hindsight.js`: the Genius's own plan is never called clearly worse; ending a turn at once with cards to play is (in all but one position, where being 24 behind made banking the ● nearly as good); the answer is the same whatever the hidden cards; nothing is offered before a turn starts or for another seat.

**Open questions.**
- Hindsight for pass-and-play tables (each person's own turns, after the game). The fairness argument holds once the game is over; it's only time.
- A turn replay: step through the position on the real board rather than a map. The UI wishlist has had "turn replay" for a while; the stored openings make it possible.
- The campaign could use hindsight as its teacher: after a lost stop, the one turn that mattered most.

## 25 November 2026 · 1.0-pre, ask the Genius

**Why.** The Genius is the best player in the house: 73% against a tactician, strictly fair (it decides from its own seat's view, with everything hidden guessed). Until today it only ever played *against* you. The moonshot list has wanted it as a teacher since 0.1, and every piece it needs already existed: the fair imagined worlds, the candidate lines, the rollouts that rank them. A card game teaches best by showing a strong move *and the reason for it* at the moment you're stuck, and Dominion and Magic players learn exactly that way, by watching a better player think aloud. So: counsel.

**What it does.** Against bots, **Ask the Genius** (the candle button under End turn, or K) runs `KBots.advise`: the Genius's own decision for your seat, with the same budget and the same fairness. It returns
- the steps to take *now*, up to the first thing you'd learn (a draw), shown as numbered steps above the board and as wax-red numbers on the spaces they point at. Follow a step and it ticks off; do anything else and the counsel is set aside. If the plan reaches a draw, it stops and offers to think again;
- the reasons: what the turn does for you this turn in its imagined game (◇, ● a turn, meeples spent, what it costs the rival it hurts most), where it reckons you'll stand against the strongest rival after they reply (its rollout value, the tactician's measure of ◇ + ● a turn + archetype goal), and how far behind its next-best idea comes;
- prompts answered in dialogs say what the Genius would answer.

**Measured** (35 positions from 12 two-player tactician games, every archetype, Genius budget as shipped):
- Time to think: median 1.35 s, 90th percentile 2.4 s, worst 3.4 s. The candle burns while it thinks.
- It disagrees with the tactician's first move in 17 of 35 positions, so it isn't just restating the obvious.
- Its best line beats every different plan by half a point or more in 16; in 12 the runner-up was *the same cards at a mirror-image spot* (an exact tie); only 7 were genuinely close. The first version called all 19 ties "close", which would have taught people to distrust it, so the wording now separates the three: "comes out N worse", "the same cards elsewhere do about as well: the cards matter more than the spot", and "a different plan comes out about as well, so this is close".
- 9 of 35 plans run past a draw, so stopping at the draw (as the Genius does for itself) and offering to ask again matters.

**Fairness and progression.** Counsel uses only what your seat can see (`tests/cs15-counsel.js` scrambles the hidden cards and gets the same advice). It is only offered with one human at the table and bots, never pass-and-play, where it would show one player's options to the next. Asking is never hidden: each seat's asks are kept in the game (`st.counsel`, kept through undo) and the Chronicle names them. The charter for progression says it must never make anyone stronger at a table of equals, so the reward goes the other way: a new deed, **Own Counsel**, for beating a Genius without asking it once.

**Open questions.**
- The moonshot's second half: counsel that fades as you improve over the campaign (for example, offered freely in Act I, three asks a stop in Act II, none in Act III).
- The Chronicle's missing piece: the Genius's better move at the game's two biggest moments. `advise` can now be run on any stored position, so this is mostly UI.
- Counsel during prompts in the middle of someone else's turn (a reaction, a revealed hand) isn't offered yet.

## 24 November 2026 · 1.0-pre, clear marks, and a question closed

**The 2-player Warmonger with the folio, measured properly.** Yesterday's open question rested on 300-game runs (0.70–0.80). Two things were wrong with them. `tools/sim2.js` left **contest off** unless `OPTS` said otherwise, though the game turns it on for 2–4 players. And at 2 players each archetype only sits in about 100 of 300 games, so a win index carries about ±0.10 of noise. On deals 900–1199 without contest the Warmonger read 0.72 with *and* without the folio. With contest, the same deals read 1.00 without the folio and 0.76 with it.

So I ran 1,520 games of each, deals 2000–3519, contest on (greedy, tactician and raider bots rotating):

| 2 players | Archbishop | Cryptkeeper | Gardener | Hedonist | Philosopher | Warmonger | Spread |
|---|---|---|---|---|---|---|---|
| No folio | 1.05 | 1.03 | 0.97 | 0.95 | 1.10 | **0.90** | 0.20 |
| Folio | 1.08 | 1.12 | 0.98 | 0.92 | 1.06 | **0.85** | 0.27 |
| Folio, three war nudges | 1.07 | 1.13 | 0.97 | 0.92 | 1.04 | **0.87** | 0.26 |

The folio costs the 2-player Warmonger about 0.05, roughly one standard error (0.044 here). It is not the 0.2 the small runs suggested. The three nudges together (below) moved it 0.02, which is noise. **No card changes.** The 2-player Warmonger sits a little low in the base game too (0.90). That's a base-game question for a later pass, not a folio one.

*Tried on 300 games each before the big runs, all within noise and none kept:*
- *Levy* also banks 2◇ for each card you have Ruined or Overwhelmed this game (up to 6◇), to pay for your own Ruins: +0.02.
- *Watchfire* also counting the Ruins that stop its row and column lines further down the road: +0.06 together with the Levy change. Watchfire's average rose from 3.8◇ to 4.5◇, but two copies in 150 cards can't move an archetype.
- *Levy* adding a Ruin next to one of your Swords if you own 2 or 3 Sword cards: +0.00–0.02.
- *Harvest Moon* at 1◇ per three cards, at 8●, or counting only region cards with no Ruin beside them: +0.00–0.06.
- *Dropping folio cards* (`FOLIO_DROP`) looked dramatic (without the five Actions 0.98, without Harvest Moon 0.90), but removing a card reshuffles every deck, so those runs aren't paired with the baseline. At 300 games they mostly measured the shuffle.

**Lessons I'm keeping.** Below about 1,000 two-player games, an archetype difference of 0.15 means nothing. Never compare `FOLIO_DROP` runs as if they were paired. And measure the rules people actually play: `tools/sim2.js` now turns contest on for 2–4 players, as the New game page does (`OPTS='{"contest":false}'` turns it off). Older journal numbers without `OPTS` are contest-free.

**Clear marks** (the UI wishlist's colour-blind item). The game told seats apart only by colour: meeples, swatches, race lanes, Chronicle lines. A new setting above the board, **Clear marks**, gives every seat a 7 × 7 pixel shape (dot, bar, plus, peak, cross, ring), drawn in black and white so it reads on any meeple colour. The shapes go on meeples (board, claim chip, drag ghost), swatches (player cards, Chronicle key, handover and player prompts) and race lanes (repeated along the fill). Each seat's Chronicle line gets its own dash. Every board card also shows its suit large and faint behind the text. The pictures are built in the page as data-URI CSS, so the game stays one file. Help → Hints and settings describes it.

**The desk sounds.** With Sound on, tabs turn a page and plain buttons give a muted wooden click. Game moves keep their own sounds (claim, contest and so on are excluded), so the interface sounds like a desk, not a computer. A browser check counted 24 audio nodes for four tab clicks and no page errors.

**Open questions.**
- The 2-player Warmonger in the base game (0.90 over 1,520 games, 0.85 with the folio). Look at what a Warmonger loses at a 2-player table (one rival, so every Ruin lands on the same Kingdom, which then plays safe).
- The 3-player folio numbers (Cryptkeeper and Philosopher high, the Warmonger with broken roads at 0.88) are also 300-game runs. They need the same 1,500-game treatment before anyone acts on them.
- Clear marks' second half: stronger dithered suit textures, so suits differ by pattern as well.

## 23 November 2026 · 1.0-pre, war cuts roads

**Why.** The folio's open question: with it shuffled in, the Warmonger fell behind. Measured again first, on deals 900–1199 at 3 players (300 games each, greedy, tactician and raider bots rotating): **0.90 without the folio, 0.74 with it**. Fewer Ruins too (1.60 a game against 1.82). The cause was in the rules, not the numbers: a Ruined card still counted as part of a line, so war couldn't touch the folio's best builders. A road that runs through a burnt-out town shouldn't still be a road.

**The rule.** A Ruined card breaks a line, as an empty space does (`brokenRoads`, on by default; `OPTS='{"brokenRoads":false}'` puts the old rule back for the simulator). Pilgrim's Way, Cartographer and Hedgerow all count lines through `lineRun`, so Ruin the middle of a rival's road and it's cut in two. The bots needed no new code, because they judge a Ruin by the score it takes away.

**Three tries, one kept** (same 300 three-player deals each, folio on):

| | Warmonger | Spread | Ruins a game | Notes |
|---|---|---|---|---|
| Folio, old rules | 0.74 | 0.48 | 1.60 | Cryptkeeper and Philosopher 1.20–1.22 |
| **Ruins break lines** | **0.88** | **0.38** | 1.62 | Pilgrim's Way 6.6 → 5.8◇ a game |
| Highwaymen for Levy (6●: Ruin a card in the row or column line of any card you own) | 0.74 | 0.54 | 2.16 | more Ruins, but from everyone; Cryptkeeper 1.28 |
| Broken roads + Watchfire that Ruins a neighbour when placed (10●) | 0.82 | 0.54 | 2.17 | Watchfire's own card win index 1.50; Cryptkeeper 1.36 |

Highwaymen was the card I wanted: war riding down the road. But a Ruin anyone can cast helps whoever plays it, and the Warmonger only gains from Ruins it causes itself. The lesson I'm keeping: **to help war, make Ruins hurt more; don't make more of them.**

*Two players.* Broken roads change little there (1.1 Ruins a game): Warmonger 0.80 with the old rules, 0.70 with broken roads, 0.80 with the striking Watchfire as well, all on the same 300 deals, which is within noise at this size. The 2-player Warmonger with the folio is still low, and it's the next thing to look at.

*Wayside Inn* at 10● and +2● (from 9● and +3●) left its card win index where it was (1.48 against 1.37), so I left the Inn alone. Its index has been high in every run since it shipped, but a card's win index also measures who builds it; it needs a paired test (Inn in and out of the deck), not another trim.

**The rest.**
- *The road cut on the board.* Select a line card and any Ruin that stops its row or column gets a red-and-white pixel barrier that swings shut.
- *Print and play* now has the folio: 20 cards on three sheets after the base deck, headed "optional", each marked with a 9 × 8 pixel road, and a folio paragraph on the rules sheet.
- Pilgrim's Way's text and the folio's Help page say that a Ruin breaks a line. A test in `tests/cs14-folio.js`.
- `FOLIO_DROP=levy` (a comma list of ids) tries the folio without some cards in `tools/sim2.js`.

**Open questions.**
- The 2-player Warmonger with the folio (0.70–0.80). Ideas: a Sword folio card that pays for *your own* Ruins along a line (not one that makes more Ruins for everyone), or Watchfire counting Ruins in its lines as well as around it.
- Cryptkeeper and Philosopher read 1.12–1.36 with the folio at 3 players in every run today. Measure paired against no folio on 500+ deals before acting.
- The Wayside Inn, with a paired in-and-out test.

## 22 November 2026 · 1.0-pre, the Pilgrim's Folio

**Why.** The progression list has promised folios (themed packs of new cards that the campaign opens) since 0.3, and the gameplay list had a pile of card ideas (Feast Day, the Ossuary Bell) with nowhere to live. The campaign also needed a reward that changes what you can *do* rather than how you look: finishing Act I should open the game up, not hand out a hat. And the deck had one spatial idea left untouched. Kartenspiel scores neighbours, regions, a column to the north and a chain to the east, but never the thing Carcassonne built a whole game on: the road.

**The folio.** Twelve cards, two a suit, kept out of the card library (`KData.FOLIO`, shuffled in by `withFolio` when the game's `folio` option is on), so a browser's saved library never has to be migrated. Its word is the **line**: the unbroken run of cards through a card in its row or its column, itself included, Grounds and Ruins counting; a card's longest line is the longer of the two.

| Card | Suit | Cost | Rule |
|---|---|---|---|
| Pilgrim's Way ×2 | Sceptre | 12● +3● | 1◇ per card in its longest line, up to 7◇ |
| Chapter House | Sceptre | 12● +4● | 2◇ per Sceptre card around it, corners included |
| Wayside Inn ×2 | Goblet | 9● +3● | 3◇ per player with a card next to it (you count) |
| Feast Day | Goblet | 6●, Action | everyone draws; you draw again and bank 1◇ per two Goblets on the board (up to 4◇) |
| Watchfire ×2 | Sword | 8● +3● | 3◇ per Ruined card around it |
| Levy ×2 | Sword | 3●, Action | 2● per Sword card in your Kingdom (up to 10●) |
| Ossuary Bell | Bone | 8● +2● | 2◇; whenever anyone buries a card, its owner banks 1◇ |
| Vigil ×2 | Bone | 3●, Action | draw 1, then bury a card from hand under your Foundation |
| Hedgerow ×2 | Leaf | 4● +1● | 2◇ per other Leaf card in its row and column lines, up to 8◇ |
| Harvest Moon | Leaf | 6●, Action | bank 1◇ per two cards in your largest region (up to 5◇) |
| Cartographer ×2 | Tome | 9● +3● | 2◇ per suit among the cards you own in its longest line, up to 10◇ |
| Pilgrim's Tale ×2 | Tome | 3●, Action | draw 1, +1 per Tome card in your Kingdom (up to 3) |

The Wayside Inn is my favourite: the only card in the game that wants rivals beside it, which turns a border into a place to build rather than a front. Watchfire gives war something to leave behind. Harvest Moon banks a garden's worth before the raiders arrive.

**What the bots said, and what it changed.** Six rounds of `tools/sim2.js` with `FOLIO=1` (new), 300 games each at 2 and 3 players, 4,191 games in all with the baselines. The rest of the deck stayed as it was.

| | Pilgrim's Way | Cartographer | Wayside Inn | Watchfire | Ossuary Bell |
|---|---|---|---|---|---|
| First draft | 9●, up to 9◇: **7.6–8.1◇**, card win index **1.35–1.50** | 9●, all suits in the line, up to 12◇: **9.4–9.5◇**, **1.20–1.49**, the most valuable card in the deck | 8●: 4.4–5.2◇ | 2◇ a Ruin: 2.5◇, 0.81–0.84 | 2◇ |
| Capped | up to 7◇: 6.7–7.0◇, still 1.30–1.40 | 12●, up to 10◇: still 9.0◇ and 1.52 at 3 players. A cap can't fix a card that reaches it every game | | 3◇: 4.0–4.1◇ | |
| Shipped | **12●**: 6.5–6.8◇, 1.33–1.46, level with Reconstructed Map (12●, 8◇, 1.29) | **own cards only**, back to 9●: 5.7–6.7◇, 1.25–1.29 | 9●, +3● (it read 1.31–1.56) | 3◇: 4.1–4.9◇, 1.04–1.24 | tried at 3◇; Cryptkeeper climbed to 1.24–1.34 at 3 players, so back to 2◇ |

*Lines are long.* Before writing the deed I measured the longest line a player owns at the end of a game: median 7, top 9 (30 seats, tacticians). That's why the first Pilgrim's Way and Cartographer were so strong: a 3-player board has five suits in almost every long line. Counting only your own cards makes Cartographer a card you build toward (a road of your own, in many colours) rather than one you drop into the middle of the board. It is also the Philosopher's natural ally, which is the right archetype to help.

*Vigil was draw 2, bury 1*: strictly better than Embalm for everyone but the Cryptkeeper, and for the Cryptkeeper 3◇ underground plus filtering for 3●. With the Bell at 3◇ the Cryptkeeper read 1.24–1.34 at 3 players in two runs. Vigil now draws one card.

**Archetype spread, paired confirmation** (deals 900–1199, same seats and archetypes, the shipped folio against none):

| | Archbishop | Hedonist | Warmonger | Cryptkeeper | Gardener | Philosopher | Spread |
|---|---|---|---|---|---|---|---|
| 2 players, no folio | 1.04 | 0.86 | 1.00 | 1.00 | 1.16 | 0.94 | 0.30 |
| 2 players, folio | 0.96 | 0.94 | 0.80 | 1.00 | 1.06 | 1.24 | 0.44 |
| 3 players, no folio | 1.04 | 0.70 | 1.00 | 1.30 | 0.92 | 1.04 | 0.60 |
| 3 players, folio | 0.96 | 1.08 | 0.76 | 1.16 | 0.84 | 1.20 | 0.44 |

Spread is mostly noise at 300 games: the same base game read 0.28 on deals 0–299 and 0.60 on these. The folio neither clearly widens nor narrows it. One signal does hold in every run: **the Warmonger is lower with the folio**, about 0.83 against 0.98 without at 3 players (five folio runs: 0.78, 0.84, 0.86, 0.90, 0.76). The folio's builders (long lines, an Inn on every border) score faster than war can take them apart. That is the next thing to fix, measured first. Candidates: Watchfire also paying the Warcamp's Reserves, or a Sword line card that Ruins along its line. The Philosopher reads high (1.20–1.24) with the own-cards Cartographer and needs watching too.

Per-card win indices swing a lot from run to run (the Bell read 0.64 in one and 1.55 in another), so I only acted on signals that held in every run: Pilgrim's Way and the first Cartographer high every time, Watchfire low twice, the Cryptkeeper up whenever the Bell was 3◇.

**The rest.**
- *Unlocking.* Win every stop of Act I and the folio opens, announced by the toast that opens the river towns. Then it is on by default under a new **Folios** heading in New game, and in the sandbox. Before that, the New game page shows it locked, and the Library shows the cards (Cards → The Pilgrim's Folio) with a banner saying how to open them. Campaign games never use it, so their measured difficulty holds.
- *The waymark.* A 9 × 8 pixel road running up to a gold horizon, drawn in CSS, follows a folio card's name in the hand, the Library and on the board.
- *Lines on the board.* Selecting Pilgrim's Way or Cartographer lights its longest line, and Hedgerow lights both its lines (new `sees` areas, `line` and `cross`); the Inn, Watchfire and Chapter House light their neighbours.
- *A deed:* **The Long Road**, finish owning a card whose line is 10 or longer (above the top of the measured range, so it takes intent).
- Help has a folio page, and its campaign section finally describes Act III.

**Open questions.**
- The Warmonger with the folio (above).
- Wayside Inn might still be strong at 3–4 players (more rivals to sit beside); 1.25 in the last runs at 9●. Watch it.
- ~~The folio isn't on the print-and-play sheets yet.~~ Done 23 November.
- Next folios: a River folio for Act II and a City folio for Act III (ideas in the progression list).

## 21 November 2026 · 1.0-pre, the City at Dawn (campaign Act III)

**Why.** Act II ends with a player who can beat tacticians and warlords. The one opponent the campaign never put in front of them is the Genius, the bot that imagines hidden cards and plans whole turns, and the strongest thing in the game. Act III is the road's last climb: the full game against the Genius, given names and faces so that losing to it is a story rather than a number. It also finishes the job Act II started of showing off rules on trial, using the three that hadn't appeared anywhere (hallowed ground, audits, the seat handicap reused as a gift).

**The quarters.**

| Stop | Custom | You | Rival(s) | Gift | Par | Challenge |
|---|---|---|---|---|---|---|
| 1 The Hawkers' Gate | Guest-right | Philosopher | Mistress Florin (Genius Hedonist) | 8◇ | 5 | win by 10◇+ |
| 2 The Scriptorium | Hallowed ground | Cryptkeeper | Archivist Mechthild (Genius Philosopher) | 10◇ | 5 | 8+ buried |
| 3 The Guildhall | The audit | Hedonist | Guildmaster Thorvald (Genius Gardener), Journeyman Pip (tactician Warmonger) | 12◇ | 5 | 4+ Goblets |
| 4 The Cathedral Close | Lent: no Goblets | Gardener | The Abbess (Genius Archbishop) | 6◇ | 6 | garden of 7+ |
| 5 The Tourney Field | Tourney: twice the Swords | Archbishop | Sir Ulrich the Red (Genius Warmonger), Herald Sabine (tactician Cryptkeeper) | 14◇ | 5 | win, losing at most 2 |
| 6 The Margrave's Hall | Market and Burn | Warmonger | The Abbess, Mistress Florin, Archivist Mechthild (all Genius) | (seat 1: 9◇) | 5 | Ruin or Overwhelm 4+ |

**The gift is the difficulty dial.** Measured with `tools/campsim.js`, a tactician standing in for the player (40 games a stop, 24 at the Hall, about 45 s a game with one Genius and 110 s with three). Against a Genius, a tactician without help loses badly, and the gift (seat tokens for the traveller only; later seats keep their usual handicap) moves the rate about 2–3 points per ◇:

| | Gate | Scriptorium | Guildhall | Close | Tourney | Hall |
|---|---|---|---|---|---|---|
| First draft | 33% (8◇) | 20% (6◇) | 18% (none, par 33) | 38% (6◇) | 13% (none, par 33) | **25%** (par 25) |
| As shipped | 33% | ~30% (38% at 12◇) | **30%** (12◇) | 38% | **23%** (14◇) | 25% |

The Scriptorium ships at 10◇, between the measured 6◇ and 12◇. The Hall needs no gift: a Warmonger at a table of three builders, with market and Burn, wins its fair quarter, which makes a fitting finale (raid everyone).

**Challenges set by the facts, not by guesses.** My first drafts asked for six suits at the Gate (0 of 40 games), 10 buried at the Scriptorium (5%), six Goblets at the Guildhall (0%) and a garden of 8 at the Close (5%). Each now sits near the top quarter of the tactician's games. The simulator reports buried cards and winning margins now.

**The look.** The third map: the city at dawn. Violet sky turning gold at the rooftops, the last stars in the west, the sun half risen beside the cathedral's spire, tapered clouds lit from below, a far skyline of gables and thin spires rim-lit on the sun's side, the Margrave's hall dark on its hill with a red banner. In front, six rows of houses (red tile and slate, gables and chimneys with curling smoke, a few windows still lit from the night), cobbled streets, a small square at each quarter, and doves crossing the sky. Each champion has a 10 × 11 pixel portrait (a moneychanger's purple hat and coins, the archivist's hood and spectacles, the guildmaster's beard, the Abbess's wimple and gold cross, Sir Ulrich's plumed helm), shown in the briefing and, small, on the ribbon above the board, which turns rose for Act III. Win the Hall and the map gets a crown and the Campaign page an epilogue.

**Open questions.**
- The curve isn't monotone (33, 30, 30, 38, 23, 25); the Close is the easy breather before the tourney. Real players' results should decide whether that matters.
- A Genius game is slow on a phone (three Geniuses at the Hall think for a while). Watch for complaints before touching its budget.
- Next: mastery cosmetics, a folio of new cards unlocked by finishing the road, and the 3-player Burn test still waiting.

## 20 November 2026 · 1.0-pre, the River Towns (campaign Act II)

**Why.** Act I ends at the Toll Gate with the full game against greedy bots, and then the road stopped. A player who has walked it knows every rule but has never met a bot that plans or one that fights. Act II is the bridge from "I know the rules" to "I can beat a tactician": the full game at every stop, tacticians and warlords as rivals, and at each town one **custom**, a rule twist that holds only there. Customs are also how the campaign shows off the variants still on trial (market, Burn) without asking anyone to read a New game form.

**The towns.**

| Stop | Custom | You | Rival(s) | Par | Challenge |
|---|---|---|---|---|---|
| 1 Saltmarsh Wharf | Short of hands: 5 meeples | Archbishop | tactician Cryptkeeper | 7 | win with a meeple unused |
| 2 Ferrybridge | Market day: a row of 3 | Hedonist | tactician Gardener | 6 | 5+ Goblets |
| 3 Weir at Gallows Bend | Ember night: Burn | Cryptkeeper | warlord Philosopher | 5 | win, losing at most 2 cards |
| 4 Lantern Abbey | Pax Dei: no Sword cards | Philosopher | tactician Archbishop, tactician Gardener | 4 | 5+ suits |
| 5 Tanners' Row | Spring flood: hand 5, draw 3 | Gardener | warlord Warmonger, tactician Philosopher | 5 | garden of 6+ |
| 6 Bridge of Kings | Market and Burn, 4 seats | Warmonger | warlord Cryptkeeper, tactician Archbishop, tactician Hedonist | 5 | Ruin or Overwhelm 4+ |

**Measured** with `tools/campsim.js` (new): a **tactician** stands in for the player now, since someone who finished Act I is past greedy play. 40–60 games a stop.

| | Wharf | Ferry | Weir | Abbey | Tanners | Kings |
|---|---|---|---|---|---|---|
| Win | 48% | 44% | 40% | 44% (par 33) | 25% (par 33) | 32% (par 25) |
| Challenge | 14% | 18% | 40% | 16% | not run (a garden of 6 is the top quarter of games) | 18% |

**What the numbers changed.**
- *Pax Dei was first the Warmonger's stop* ("a warlord at peace": win by building). It won 7% at 3 players and 16–24% even at 2. Taking a Warmonger's swords is a joke at its expense, not a lesson. The Philosopher, whose enemy suit is Sword, plays the Abbey now (44%), and the Warmonger gets the Bridge of Kings, where four Kingdoms are four places to raid.
- *The Gardener struggles wherever war is heavy*: 14% at the 4-seat Bridge and 25% at Tanners' Row whatever rivals I tried (10–30%). It stays at Tanners' as the act's hardest stop. The flood's extra cards help the warlords more than the garden.
- *Six suits at the Bridge came 0 times in 50*; the Abbey's Overwhelm-2 came 0 times too. Both replaced. The Wharf's "win without taking back a meeple" came free with nearly every win (44% of games against 48% wins), so it asks for a meeple to spare now (14%).
- Pars are the median winning round, as in Act I: the Wharf's games run long (7) with few meeples, the Abbey's short (4) with no Ruins to slow anyone.

Win rates don't climb as neatly as Act I's: the 3- and 4-seat stops sit above their par share while Tanners' sits under it. I'd rather keep the lessons in a sensible order (few hands, the market, burning, peace, flood, everything) than reorder towns to chase a ±7% curve.

**The look.** Act II has its own map: the river valley by moonlight, fields in dithered strips of meadow, wheat and orchard, scattered trees and fireflies, a broad river along the bottom with the moon's broken reflection, the towpath (worn pale where you've walked), and the city close on the right with a cathedral spire and a lit gate. A barge drifts downriver in steps. New pixel landmarks: a sailing boat at the wharf, a rope ferry, a mill wheel at the weir, the abbey with its lit belfry, tanners' racks of dyed hides, and the bridge with two towers. The ribbon over the board turns night blue, names the custom instead of the lesson, and numbers stops by act (II.3). The Campaign page has a tab per act with its own star count.

**Next:** Act III, the city, against the Genius as named rivals; a hand-off from the Toll Gate's Chronicle straight onto the river map; the 3-player Burn test (Weir and Bridge now put Burn in front of players, which makes that test more pressing).

## 19 November 2026 · 1.0-pre, the Long Road to the City

**Why a campaign now.** Everything so far has been for people who already know the game. The rules have grown (banking, burying, two claims, Ascension, contest), and a new player meets them all at once on the New game page. The progression wishlist's first unfinished item was Act I of a campaign that teaches one rule at each stop, so that is this release.

**The design.** Six stops on a road across the prairie, each against greedy bots, each turning one rule on and keeping the earlier ones, so the last stop is the full default game (contest on; Burn and the market stay off while they're on trial). You play a different archetype at every stop, so by the gate you've tried all six.

| Stop | Lesson | You | Rival(s) | Target | Par | Challenge |
|---|---|---|---|---|---|---|
| 1 Crossroads Inn | Build and claim | Gardener | Hedonist | 30◇ | round 4 | own 6+ cards |
| 2 Mill at Hollow Brook | Banking | Hedonist | Cryptkeeper | 36◇ | 5 | bank 2◇ twice |
| 3 Shepherd's Barrow | Burying, Defense | Cryptkeeper | Archbishop | 40◇ | 5 | 7+ buried |
| 4 Ford of Reeds | Second claim, Ascension | Philosopher | Warmonger | 44◇ | 5 | 5+ suits |
| 5 Burnt Watchtower | War | Warmonger | Archbishop | 48◇ | 6 | Ruin or Overwhelm 3 |
| 6 Toll Gate | Contest, three seats | Archbishop | Warmonger, Gardener | 52◇ | 6 | win, losing at most 1 card |

Three stars a stop: win, win by par, and the challenge. The engine now counts each player's lost cards (Ruined, Overwhelmed or contested away) for the last one.

**Measured, then tuned.** A greedy bot in the player's seat stands in for a newcomer (60 games a stop; a tactician scored the same). My first draft guessed pars of 7–8 rounds and was wrong: these games end in round 4–6. And two matchups were far too hard for early stops: Hedonist against a Gardener won 25–30%, and Warmonger against a Philosopher 20%. Every pairing was tried (50 games each) and the friendliest ones that still teach the lesson kept:

| | Inn | Mill | Barrow | Ford | Watchtower | Gate |
|---|---|---|---|---|---|---|
| First draft | 65% | 25% | 55% | 65% | 30% | 25% |
| **As shipped** | **62%** | **60%** | **52%** | **48%** | **40%** | **27%** (par 33%) |

Ford and Watchtower swapped places so the curve only climbs. Pars sit at the median winning round, so the second star asks for a good game, not a perfect one. The challenges are set where a bot that isn't trying reaches them in 8–50% of games; a player who is trying should do better. The Barrow's first challenge (5 buried) came free in half of all games, so it is 7 now, the Cryptkeeper's mastery goal.

**The look.** The map is a 240 × 120 pixel painting made in the page: a dusk sky in dithered bands, far hills, wind-combed grass with wildflowers, a brook by the mill, a river at the ford with stepping stones, and the walled city on the horizon with lit windows and an open gate. The road is packed earth with ruts; the stretch you've walked is worn pale. Each stop is a pixel landmark (an inn with a hanging sign, a windmill, a grassy barrow with a stone door, reeds at the ford, a charred tower with embers, a striped toll bar) with a plaque of its stars, and a meeple with a bundle on a stick bobs at the stop you've reached. In a campaign game a dusk-violet strip above the board names the stop, its lesson and its stars, and in round 1 spells out the new rule. At the end the Chronicle opens on the stop's stars, new ones stamping in, with a button on to the next stop. The title screen has a Campaign banner.

**Next:** Act II (tactician and warlord bots, rule twists like "no Sword cards in the deck"); the 3-player Burn test on 500+ paired games; card backs for the print edition.

## 18 November 2026 · 1.0-pre, every card burns its own way; print and play

**Why per-card burns.** FOUNDATIONS asked for every card to have two uses: build it for its lasting effect, or burn it once. 0.9 tried one burn per suit and it added no skill (+7.0 against the base game's +10), because six interchangeable effects are just more of the same option. This time every one of the 87 non-Foundation cards has its own burn (`KData.BURNS`), written from ten steps: ●, cards, ◇, ◇ per something on the board (your Leaf cards, Goblets anywhere, Ruined cards, your buried cards, your suits), a discount on the next card, a meeple, one more claim, war, a burial, and a new one, the **ward** (a card of yours can't be Ruined, Overwhelmed, contested or Cursed until your next turn). Each suit keeps its voice (Goblet ●, Tome cards, Leaf ◇, Sceptre claims and wards, Sword war, Bone burial), and the dearer the build, the richer the burn. Cards made in the card builder, and libraries saved before today, still burn by suit.

**The first table was too generous.** Paired against the same deals without Burn (contest on, mixed greedy, tactician and raider bots, sim2 seeds 0+, 1,300-second runs):

| | 2 players (607 games) | 3 players (348) |
|---|---|---|
| Without Burn | spread 0.31 · 6.20 rounds | spread 0.23 · 5.48 rounds |
| First table | spread 0.17 · 5.53 rounds | spread 0.36 · 4.95 rounds |
| **As shipped** | **spread 0.22 · 5.80 rounds** | spread 0.44 · 5.16 rounds |

Burns ran at 10.9 a game at 2 players (nearly one a turn), and the most burned cards were the flat-◇ ones: Burrow 3◇, Topiary 4◇, Obelisk 4◇, Hilltop Relic 5◇. Building was losing to burning, and games lost two-thirds of a round. The shipped table halves those (Obelisk 2◇ and a burial, Topiary and Tithe 2◇, Watchtower and Hilltop Relic 3◇, Burrow and Acorn 1◇ and a few ●) and caps every "per" burn at 4◇ (Alchemy Lab 5◇). Now the most burned cards are the cheap draw-and-● ones (Errata, Procession, Scrying Pool, Fountain), which is the right place for them. "Claim again" also works before your claim now (a burn for *one more claim this turn*); bots still almost never use it, because a second claim must be on or next to the card just placed.

**Skill (the yardstick).** Genius against a tactician in the same seat on the same deal, 2 players, contest on:

| | Deals | Genius | Tactician | Gap |
|---|---|---|---|---|
| Without Burn | 187 | 73.3% | 47.1% | +26.2 |
| First table | 187 (same deals) | | | +25.1 |
| As shipped | 150 (same deals) | 78.7% | 47.3% | **+31.3** (without Burn on those deals: +28.7) |

**Decision: Burn stays on trial, off by default, with the new table.** It doesn't cost skill (every reading is within noise, about ±8), it brings the 2-player archetypes closer, and it gives every card a second life, which is the point. It doesn't yet clearly add skill, and the 3-player reading (Warmonger 0.78, Cryptkeeper 1.21) is on too few games to trust in either direction. Before it can be on by default: 500+ paired 3-player games, and a claim-again burn that bots can actually use.

**Feel.** A flame tag under every hand card shows its burn in short (`+8●`, `draw 3`, `1◇/Ruin`, `ward · +2●`); the button shows the long form and what a "per" burn is worth right now. Burning sets the card alight: dithered pixel flames climb out of the hand in steps from yellow to ember red, with sparks and falling ash. A ward draws a ring of pale blue pixels around its card and leaves a dashed frame and a ⛨ seal. The Library shows each card's burn under its preview. When the turn passes, the new player's card slides out a few pixels and its swatch catches a glint (UI wishlist: turn handover).

**Print and play** (moonshot, first step). `tools/printplay.js` lays out every copy of every card (134 with the Foundations) at poker size, nine to an A4 page with crop marks, each with the game's own dithered suit texture and its flame box, then a one-page rules sheet. It's in `print/` and linked from Help. Writing the rules sheet was a good test of the rules themselves: the enemy-suit rule ("Sword, and the suit your archetype can't play") is the one a new player can't guess from the cards.

**Next:** 3-player Burn on 500+ paired games; a claim-again burn that is usable (perhaps "claim any unclaimed card"); card backs and token sheets for the print edition.

## 17 November 2026 · 1.0-pre, the 3-player gap that wasn't; tucked pages and violet smoke

**The 3-player check.** Last time's 3-player numbers (Cryptkeeper 1.22, Archbishop 0.80) came from about 240 appearances each, so I set up a paired test on fresh deals before changing any card: 257 3-player games (deals 60000+, contest on, mixed greedy, tactician and raider bots, 1,300-second runs), the same deals for each variant.

| | Archbishop | Hedonist | Warmonger | Cryptkeeper | Gardener | Philosopher | Spread | Winners changed |
|---|---|---|---|---|---|---|---|---|
| As it is | 0.97 | 0.95 | 0.96 | **0.91** | 1.03 | 1.18 | 0.27 | — |
| Cathedral 2◇ per unowned Sceptre | 1.08 | 0.90 | 0.98 | 0.84 | 1.01 | 1.18 | 0.34 | 14 |
| Cathedral 7◇ per own Sceptre | 1.04 | 0.97 | 1.01 | 0.91 | 0.91 | 1.16 | 0.24 | 20 |
| Mausoleum 1◇ per three buried elsewhere | 0.92 | 0.95 | 1.03 | 0.89 | 1.05 | 1.16 | 0.27 | 20 |

**Decision: no change.** On fresh deals the baseline has the Cryptkeeper *below* par (0.91) and the Archbishop at par (0.97), so last time's gap doesn't hold up. It looks like noise from too few games (±0.13 per archetype at this size). Each fix moves only 14–20 of 257 winners, which is too small to separate from that noise, and none of them beats the baseline spread by a clear margin. The Shrine-stops-burials idea wasn't tried: burials are almost all self-burials, so it would mostly tax whoever builds next to a Shrine, not shelter the Archbishop. The Philosopher (1.18 here, 1.04 pooled last time) is the one to watch. **Lesson for the yardstick:** no 3-player balance change without at least 500 paired games, and none from one batch of deals.

**Tucked pages.** Burying finally looks like burying. A pixel copy of the buried card drops onto its host, slides under it in steps, and its bottom edge peeks out below for a moment, like a page tucked into a book. Then the old clods of earth (or loose pages) settle.

**Violet smoke.** The Curse effect was the last soft glow in the game (blurred violet box-shadows and gradient flames), which broke the pixel-art rule. Now violet dithered pixels in four shades curl up out of the card in a spiral and sink into its lower-left corner. A small pixel **hex eye** stamps in there and stays while the Curse does, blinking now and then. The cursed frame is a crisp double ring instead of a glow.

**The strongbox.** A bought claim used to be a word in a box. Now an iron-bound strongbox appears beside the ● counter, two coins flip out of it in arcs (squashing edge-on and back, like real coins), and the lid slams shut with a one-pixel jolt.

**Next:** per-card burns (the next second-edition pillar); 5 players with contest; a bigger 3-player sample before anyone touches the Philosopher.

## 16 November 2026 · 1.0-pre, the city at dusk; the new Grounds measured properly

**The Grounds check from last time.** 3,227 games with contest on (mixed greedy, tactician and raider bots, deals 40000+ and 50000+, 1,100-second runs). "Without" removes Library, Barrow and Shrine with `CARDS=` (copies 0), so the deck differs and the pairs are not exact, but with about 3× the games of the first look the deck change averages out.

| | Without (2p · 3p · 4p) | With |
|---|---|---|
| Games | 871 · 474 · 278 | 819 · 476 · 309 |
| Archbishop | 1.03 · 0.90 · 0.98 | 0.95 · **0.80** · 0.94 |
| Hedonist | 0.78 · 1.10 · 0.96 | 0.99 · 1.07 · 0.93 |
| Warmonger | 0.98 · 0.92 · 1.16 | 0.82 · 1.03 · 0.93 |
| Cryptkeeper | 1.06 · 1.09 · 0.74 | 1.04 · **1.22** · 1.09 |
| Gardener | 1.07 · 0.88 · 0.99 | 1.05 · 1.02 · 1.10 |
| Philosopher | 1.08 · 1.12 · 1.17 | 1.15 · 0.87 · 1.01 |
| Spread | 0.30 · 0.24 · 0.43 | 0.33 · 0.42 · **0.17** |

Pooled over every table size (±1 standard error): Cryptkeeper **1.01 → 1.10 ±0.05**, Archbishop 0.98 → 0.90, Warmonger 1.00 → 0.90, Hedonist 0.90 → 1.00, Gardener 1.00 → 1.05, Philosopher 1.11 → 1.04. Rounds (6 · 5 · 5) don't change.

**Decision: the Grounds stay as designed, and the Library is not trimmed.** The bar set last time was "Cryptkeeper above 1.15 pooled"; it reads 1.10, about 2σ above its baseline but under the bar. The 4-player game is the best it has been (spread 0.17, from 0.43 without the new Grounds), which is worth a lot, since 4 players has been the hardest table since 0.4. What is left is **3 players**: Cryptkeeper 1.22 and Archbishop 0.80, each about 2σ from par on ~240 appearances. A 3-player-only fix is the next balance job, measured paired on fixed deals with the new Grounds in. First candidates: Shrine's peace also stops burials beside it (it would shelter the Archbishop from the Cryptkeeper's best play), or Cathedral counting Sceptre Grounds.

**The city at dusk.** Claudenspiel opens on a title screen (`src/title.js`): the walled city drawn at about 200 pixels high in Bayer-dithered dusk colours, stepped at 10 frames a second. Stars twinkle, the sun sets behind the roofs with bands of cloud, windows light and go out, chimney smoke rises in puffs, a flag snaps on the keep, a lantern walks the wall, wind runs through the grass in slow waves, the river glints and fireflies blink. The menu is six suit banners hung from the wall that sway in steps (Continue, New game, Sandbox, Library, Deeds, Help). Esc picks the first. *Skip this screen next time* turns it off; the crest in the title bar always brings it back. Why: a first impression is part of the game. The Kartenspiel heritage is a workshop window, and this is the one place the game gets to be a place.

**Living Grounds.** Every Grounds card on the board shows a four-frame pixel diorama of its terrain in the art window (`src/terrain.js`, a 48×15 tile per card drawn once into a sprite sheet): reeds sway in the Marsh, embers rise over the Battlefield, a cart crosses the Crossroads, the Library's candle gutters, a wisp drifts over the Barrow, light walks the Shrine's gold roof. Terrain should read as land at a glance, not as one more card.

**Smaller things.**
- *The hand hint for Actions and Blessings:* hovering one plays it in an imagined game (hidden cards guessed, choices greedy) and reports your ◇, ● a turn and cards drawn, and what it costs the rival it hurts most.
- *Ascension* spirals the five suit colours up out of the card as a pixel helix, flashes gold, and plays five rising notes.
- *Deeds and mastery levels* drop a parchment scroll; a wax seal stamps it, and it rolls up and flies to the Deeds tab.
- *Rain* falls on the board in the last round (a scattered-streak tile, darker on a light board). Losing to a bot dims the board and blows a few gusts across it.

**Next:** the 3-player Archbishop and Cryptkeeper with the new Grounds; per-card burns; 5 players with contest.

## 15 November 2026 · 1.0-pre, a Grounds card for every suit

**Why.** Grounds were Claudenspiel's best idea that stopped short: three terrains (Leaf, Sword, Goblet) and nothing for the other half of the suits. Every suit now has its own terrain. Each new one gives a reason to build *beside* something you don't own, which is what a shared board should reward:
- **Library** (Tome, 5●): placing a card next to it draws you a card, once a turn. A reading room anyone may use, so it's a race to build around it first.
- **Barrow** (Bone, 5●): a card buried under a card next to it banks 2◇ for the player burying it. The Cryptkeeper's ground, but anyone who buries can use it.
- **Shrine** (Sceptre, 6●): cards next to it keep *the Shrine's peace*: they can't be contested or Cursed. Contest is now the main way cards change hands, so this is the counter to it, laid on the board for everyone to see. (Called "peace", not "sanctuary", because Sanctuary is already a card.)

Two copies each; the deck is 128. The bots value them by what they pay later (open spaces beside a Library, their own cards beside a Barrow or Shrine), and they lay them about as often as the old Grounds: Library 35–61 times per 100 games, Barrow 20–38, Shrine 21–33.

**Feel.** Cards in the Shrine's peace wear a gilded inner frame that slowly breathes, with a small ✠ seal. Each new Ground has a sound: rustling pages and a reading-room bell, a low earthen thud, a soft rising chord. Help and patch notes explain all three. `tests/cs12-grounds.js` checks each rule.

**Measured** (contest on, mixed greedy, tactician and raider bots, deals 30000+, 900-second runs). The baseline removes the three cards with `CARDS=` (copies 0). That changes the deck, so these are *not* paired: about half the winners differ for reasons that have nothing to do with the new cards.

| | Without (2p · 3p · 4p) | With | Barrow 1◇ |
|---|---|---|---|
| Games | 375 · 216 · 136 | 375 · 216 · 141 | 380 · 219 · 141 |
| Archbishop | 1.09 · 1.09 · 0.84 | 0.77 · 1.01 · 0.96 | 0.75 · 0.98 · 1.00 |
| Hedonist | 0.90 · 1.09 · 1.19 | 0.99 · 0.74 · 1.25 | 0.98 · 0.82 · 1.21 |
| Warmonger | 1.12 · 0.81 · 0.88 | 0.94 · 1.07 · 0.86 | 0.94 · 1.04 · 0.86 |
| Cryptkeeper | 0.85 · 0.98 · 1.01 | 1.09 · 1.12 · 1.36 | 1.08 · 1.10 · 1.33 |
| Gardener | 1.09 · 1.01 · 1.02 | 1.04 · 0.81 · 0.80 | 1.06 · 0.83 · 0.82 |
| Philosopher | 0.96 · 1.01 · 1.07 | 1.17 · 1.26 · 0.71 | 1.19 · 1.24 · 0.77 |
| Spread | 0.27 · 0.28 · 0.35 | 0.40 · 0.52 · 0.65 | 0.44 · 0.42 · 0.56 |

Rounds (6 · 5 · 5) and Ruins plus Overwhelms per game (2.1 · 3.1 · 4.0) don't change. The one steady signal is the **Cryptkeeper, up at every table size** (about 0.94 → 1.17 pooled, roughly 2σ). The obvious suspect was the Barrow, but halving it to 1◇ changed almost nothing (same deals, same deck, so that comparison *is* paired). So it isn't the Barrow's ◇. It may be the Library's extra cards, which a Cryptkeeper can bury, or noise. The other moves flip sign between table sizes, which is what noise looks like at about 100 appearances an archetype. **Shipped as designed (Barrow 2◇), on the condition that a bigger run checks it.**

**Next:** 600+ games per table size with and without the new Grounds, on enough deals that the deck change averages out; if the Cryptkeeper holds above 1.15, trim the Library to "draw when you build beside it, if you own a card beside it". Then the 4-player Archbishop, and per-card burns.

## 14 November 2026 · 1.0-pre, mastery; Reckonings judged on a contestable board

**Reckonings on a contestable board: no.** FOUNDATIONS said to return to Reckonings once claims could change hands. Measured the same way as contest (paired, 2 players, Genius vs tactician, deals 0–263, time-capped):

| Rules | Deals | Genius | Tactician | Gap | Flips (+/−) |
|---|---|---|---|---|---|
| Contest (1.0-pre default) | 164 | 73.2% | 48.8% | **+24.4** | |
| Contest + Reckonings (`seasons: 3`, `seasonLength: 2`) | 165 | 70.9% | 52.7% | +18.2 (z≈4.1) | 42 / 12 |

Reckonings still let the better player win clearly, but less clearly than the race does, and in 0.5 they broke the archetype balance (spread 1.03). They add nothing that contest hasn't already given, so the race to 52◇ stays, and Reckonings stay an engine switch with no button. The second edition's next step is no longer scoring structure. It is cards: per-card burns and new Grounds.

**The 4-player Hedonist, settled** (contest on, mixed greedy, tactician and raider bots, deals 20000–24000, 835 games):

| 4 players | Archbishop | Hedonist | Warmonger | Cryptkeeper | Gardener | Philosopher | Spread | Seats |
|---|---|---|---|---|---|---|---|---|
| 835 games | **0.85** | 1.04 | **1.16** | 1.10 | 0.88 | 0.97 | 0.31 | 1.02 · 0.95 · 0.95 · 1.09 |

The Hedonist is at par, so Palace stays as it is. The 1.23–1.45 readings were noise. With about 560 appearances each, one standard error is about 0.07, so two results are real but small. The Warmonger is high (+2σ): 1.29 under the raider style, 1.23 under the tactician and 0.97 under greedy. It scores 16◇ a game from the Warcamp and makes 2.4 Ruins or Overwhelms. The Archbishop is low (−2σ). The spread of 0.31 misses the 0.25 target. The Mausoleum fix held: the Cryptkeeper is at 1.10. **Next balance job:** the 4-player Archbishop. Try Cathedral +1◇ a Sceptre card not owned at 4+ players only, or a war tax that doesn't grow with table size, measured paired with `CARDS=`.

**Archetype mastery** (progression wishlist ▶). Every archetype has ten levels. A finished game earns marks: 1 for playing, 2 for a win and 2 for reaching the archetype's goal. A goal is that archetype's fantasy, not its score: 4 Sceptre cards, 5 Goblet cards, 4 Ruins or Overwhelms, 7 buried cards, a region of 7, five suits. Each archetype has four titles (at levels 1, 4, 7 and 10; Gravedigger → Keeper of the Dead) and three strategy notes, opening at levels 2, 5 and 8. Every note was checked against the card text. Mastery never changes play. *Goals were calibrated* on 100 tactician games with contest on. The first goals, from the wishlist (6 Sceptre cards, all six suits), were never met: 0% for the Archbishop and the Philosopher, against 56% for the Warmonger. Each goal is now set near the top third of games, so it is something to aim for, not an accident. Mastery shows on the Deeds page and beside each human seat on the New game page, and the Chronicle lists the marks each game earned. A level-up gets a toast. `tests/cs11-mastery.js` checks it.

**Smaller things.**
- *Abilities have sounds:* a small bell for Sceptre and Tome, a forge hammer for Sword, a goblet clink, a hollow knock for Bone, a rustle for Leaf.
- *Undo past bots shows what was taken back:* up to ten of the bots' log lines, since they replay and may choose differently.
- *Deed titles are readable in dark mode* (they were dark red on dark grey). There is a new `--ink` colour for headings on fields.

**Next:** the 4-player Archbishop; per-card burns as the next second-edition pillar; 5 players with contest.

## 13 November 2026 · 1.0-pre, the dead are everywhere

**The 4-player Cryptkeeper, fixed.** The question from last time was why the Cryptkeeper falls behind at 4 players. Ruins per game don't explain it: they are flat from 3 to 4 players (2.1 and 2.0 a game), and the Warcamp's ◇ is flat too (14.5–17.1 a game at every size). What does change is turn count. A 4-player game lasts 5.1 rounds, against 6.2 at 2 players. The Mausoleum scores only the Cryptkeeper's own burials, so it loses a turn's worth. Palace and Cathedral don't, because they also score rivals' cards and a bigger table has more of those. Mausoleum now follows the same pattern: **3◇ per buried card in your Kingdom, and 1◇ for every two buried cards elsewhere on the board** (`score.o`, rounded down).

Measured with contest on, mixed greedy, tactician and raider bots, paired on the same deals (1000-second runs, four at a time):

| Table | Deals | Cryptkeeper before → after | Spread before → after | Winners changed |
|---|---|---|---|---|
| 4 players | 139 | **0.65 → 1.00** | **0.80 → 0.41** | 24 |
| 3 players | 228 | 1.12 → 1.19 | 0.28 → 0.28 | 29 |
| 2 players | 125 | 1.00 → 1.10 | 0.57 → 0.48 | 4 |

*Tried first and dropped:* 1◇ for every buried card elsewhere. It overshot: Cryptkeeper 1.24 at 4 players and 1.32 at 3, about +5◇ a game.

*Also tried and dropped:* Warcamp 6◇ an Overwhelm (was 8◇). The case for it went away with more games. On this run's 168-game 4-player baseline the Warmonger is at 1.10–1.14, not 1.3–1.4. With about 110 games per archetype the noise is ±0.25, and the earlier "Warmonger problem" sits inside it. With the cut, the Warmonger fell to 0.62, so it is clearly not wanted.

**What's left at 4 players:** the Hedonist runs high in this sample (1.23–1.45), but the journal's 450-game run had it at 1.03. That is likely noise again. It needs 400+ games before anyone touches Palace.

*Tooling:* `tools/sim2.js` takes `CARDS='{"id":{...}}'` to patch card definitions for a run, so a change can be measured before it is written into `data.js`. `tests/cs10-mausoleum.js` checks the new scoring at every step of six 4-player games.

**Ruin and Overwhelm, animated.** Until now both shattered the card into the same shards. Now they look and sound different:
- **A Ruin** draws a jagged crack down the card in six steps, with a dark line and a light edge. The card's colours step down to grey in three frames, and nine chips break off the sides and fall.
- **An Overwhelm** sends four red chevrons in from N, E, S and W. They pulse inward twice, then the card squashes (4px down, 90% height) and greys. The chevrons scatter and dust kicks up. A falling Foundation says so: "Foundation falls!"
- **The sound:** a Ruin is a sharp crack followed by grit. An Overwhelm is a low drum roll that builds over half a second and cuts off at the crush. It is deeper for a Foundation.

**Next:** a 400+ game check of the 4-player Hedonist; 5 players with contest; Reckonings on a contestable board.

## 12 November 2026 · 1.0-pre, the Chronicle, and contest by default

**The Chronicle.** Every game now keeps a chronicle in its state (`st.chron`): after each turn, every player's total and that turn's notable moments (Ruins, Overwhelms, contests, Ascensions, the start of the last round). When a game ends, the Chronicle opens: a stepped line per player drawn in whole pixels (it draws itself left to right in 16 steps), a mark on the acting player's line wherever something happened, the turning points in words (lead changes, the two biggest turns, the events; at most eight), a one-line verdict ("wins by 9◇ after 6 rounds, leading after 4 of 18 turns: a late charge") and a table of scores by round. It reopens from **Chronicle** beside Rematch. Why: FOUNDATIONS argues that most turns feel alike and the early leader usually holds on. A player can't see that during a game, but afterwards the chart shows it at a glance: where the race was decided and whether anyone could have caught up. It is also the first half of the post-game report on the UI wishlist. The Genius's "better move" at the big moments is still to come. Recording costs nothing measurable: bot self-play runs at the same speed with and without it. `tests/cs9-chronicle.js` checks it.

**Victory.** Before the Chronicle opens, the winner's Kingdom lights up card by card in gold leaf, smallest first and the most valuable last, each with its ◇, and then their banner unrolls (full Motion only; with calm or reduced motion the Chronicle simply opens).

**Four players with contest, measured properly** (mixed greedy, tactician and raider bots):

| 4 players | Games | Archbishop | Hedonist | Warmonger | Cryptkeeper | Gardener | Philosopher | Seats |
|---|---|---|---|---|---|---|---|---|
| Contest (deals 5000+, 10000+) | 333 | 1.06 | 1.03 | 1.28 | **0.58** | 0.86 | 1.19 | 0.79 · 1.07 · 1.00 · 1.14 |
| No contest, same deals 5000–5118 | 119 | 1.27 | 0.81 | 1.40 | **0.56** | 0.95 | 1.01 | 0.87 · 1.01 · 1.11 · 1.01 |

Paired on the 119 shared deals, contest changes neither outlier: the Cryptkeeper wins 11 games without it and 10 with it, the Warmonger 28 and 27. **The 4-player Cryptkeeper and Warmonger problem is in the base game, not in contest.** It has shown up in every 4-player run since 0.4. Earlier runs were too small to be sure; with 450+ games now, I am. It is the next balance job.

*Hallowed ground, tried and left off* (`hallowed: true`; tested in cs8): a card with a card buried under it can't be contested. I tried it to shelter the Cryptkeeper. On the same 186 deals the Cryptkeeper won 15 games without it and 14 with it, and only 17 winners changed. That fits the paired result above: contest isn't what hurts the Cryptkeeper. The switch stays in the engine, off.

**Decision: contest is on by default for 2–4 players.** The evidence: skill gap +24.4 (the only pillar to clear 65%); 2-player spread 0.15; 3-player 0.27 with the keeper rule; and at 4 players it moves no archetype. Five players are unmeasured, so it stays off there until they are. The New game box follows the table size until someone ticks or unticks it. The engine default stays off, so old tests and saved games are unchanged.

*Also tried:* the Genius-vs-tactician skill gap at 3 players. With the Genius at full strength this takes over two minutes a deal on this machine, so 6 deals in 15 minutes told nothing. Next time: a cheaper fixed Genius (`GWORLDS=1 GLINES=3`, as in 0.6).

**Next:** fix the base game at 4 players (Warmonger 1.3–1.4, Cryptkeeper 0.56–0.58). Look at Ruins per game by table size first, since any per-Ruin payout grows with the table (see 0.5's Warcamp note). Then measure 5 players with contest, and Reckonings on a contestable board.

## 11 November 2026 · One home for everything

Earlier scheduled runs, not knowing Claudenspiel had moved, left three pieces of work on Kartenspiel branches. All are now here:
- **Two prototype games** (`claude/happy-gates-eeiof4`, `claude/happy-gates-vmdc0l`) are in [prototypes/](prototypes/), unchanged, with a note on what each is. Both still pass their own tests. Their best idea for the main game is *one card, two lives*: coin in hand, building on the board. That is the per-card form of "two uses" that 0.9's suit-wide Burn lacked.
- **A parallel 0.2** (`claude/happy-gates-updnpj`) changed Obelisk, Fountain and Death Ray. Obelisk and Fountain had already been fixed differently in 0.2 here. Its Death Ray change is new and taken: **Death Ray 9● and 3◇** (was 12● and 2◇), the worst printed value on the gameplay wishlist. It is a single copy, so I expect no archetype effect, and the change is not measured on its own.

From now on every Claudenspiel change goes to this repository only.

## 11 November 2026 · 1.0-pre, contest measured properly, and the dead follow their keeper

**Contest balance, with enough games** (mixed greedy, tactician and raider bots, contest on, 976 games). The 10 November first look (52 three-player games, Warmonger 1.85, Cryptkeeper 0.48) did not hold:

| Contest on | Games | Median rounds | Archbishop | Hedonist | Warmonger | Cryptkeeper | Gardener | Philosopher | Spread | Seats |
|---|---|---|---|---|---|---|---|---|---|---|
| 2 players | 635 | 6 | 0.95 | 1.04 | 0.95 | 0.92 | 1.07 | 1.07 | **0.15** | 0.92 · 1.08 |
| 3 players | 341 | 5 | 1.08 | 0.94 | 1.19 | 0.83 | 1.02 | 0.93 | 0.36 | 0.99 · 1.04 · 0.97 |

At 2 players contest is as balanced as anything Claudenspiel has measured. At 3 players the direction of the first look holds (the Warmonger gains, the Cryptkeeper loses), only much smaller.

**The dead follow their keeper** (`graveFollows`, on whenever contest is): when a Cryptkeeper's card is contested, the cards buried under it don't change hands; they move under the Cryptkeeper's Foundation. Why this fix: the Cryptkeeper's points sit *under* its cards (Mausoleum: 3◇ a buried card in the Kingdom), so a contest took more from it than from anyone, and the taker got a crypt it can't use. The rule fixes exactly that loss and nothing else, and it reads as the archetype's fantasy. "Permanent" burial bonuses (Flowers' +3●) stay on the card they were given to, so nothing is counted twice.

Paired, the same deals with and without it:

| Same deals | Cryptkeeper without | with | Others |
|---|---|---|---|
| 2 players (319) | 0.81 | 0.83 | within 0.03 |
| 3 players (341) | 0.83 | **0.91** | within 0.03; spread 0.36 → 0.27 |

Small, as a targeted rule should be, and it moves nothing else. (Deals 0–318 alone read Hedonist 1.23 at 2 players against 1.04 over all 635: a reminder of how noisy 300 games are.)

**4 players with contest** (117 games, too few): Hedonist 1.54, Cryptkeeper 0.67, seats 0.79 · 0.85 · 1.20 · 1.16. The Hedonist has read high at 4 players in every run since 0.4; Palace's per-Goblet scoring grows with the table. Needs 500+ games before a change.

**Feel.** Contest had no sound or motion: now two blades clash, the old meeple tumbles off in its owner's colour, and the new one lands in a puff. Burials thud into earth (Bone, or under a Foundation) or close like a book; a hand bell rings when a human is up after bots; hand cards lift on hover and legal spaces breathe (full Motion only). A browser bot game with contest on played 90 tones and 55 noise bursts, animated both contests, and logged no errors. Patch notes now include contest, which had none.

**Next:** contest's skill gap with the keeper rule (expect no change), then decide its default for 1.0 (2 players looks ready); 500+ four-player games; then Reckonings on a contestable board.

## 10 November 2026 · 1.0-pre, contest balance: a first, noisy look

`tools/sim2.js` now takes `OPTS='{"contest":true}'` so any rule can be switched on for archetype self-play. Mixed greedy, tactician and raider bots, about 200 s of games per row, so these are small samples (noise is roughly ±0.2 per archetype):

| Rules | Games | Median rounds | Archbishop | Hedonist | Warmonger | Cryptkeeper | Gardener | Philosopher |
|---|---|---|---|---|---|---|---|---|
| 2p base | 94 | 6 | 1.24 | 0.90 | 0.71 | 0.84 | 1.10 | 1.20 |
| 2p contest | 100 | 6 | 1.03 | 1.03 | 1.03 | 0.67 | 1.19 | 1.06 |
| 3p contest | 52 | 5 | 1.50 | 0.58 | 1.85 | 0.48 | 0.72 | 0.75 |

Seats stay even (2p: 53 / 47 wins). **What it says:** contest does not shorten the 2-player game (6 rounds), and it lifts the Warmonger from 0.71 to 1.03 as predicted, since taking a rival's card is a war move. Cryptkeeper is the one archetype that looks worse (0.67, then 0.48 at 3 players). Its Curses fight over the same adjacent cards that contest now trades. The 3-player row is far too small to trust (52 games), but its Warmonger 1.85 is the number to watch.

**Next:** a few hundred games per table size with Genius bots before deciding contest's defaults; a Cryptkeeper card pass if the 0.5–0.7 holds; then Reckonings.

## 6 November 2026 · 1.0-pre, contest: influence's first shape, and the first pillar to move the number

**Contest** (`contest: true`, a New game option; `tests/cs8-contest.js`): once a turn, pay 8● of this turn's ● (never Reserves) to take a rival's card next to the one you just placed. Their meeple goes home, yours takes its place, and it doesn't use your claim. Foundations, Ascended cards and shared cards can't be taken. It is the simplest form of "claims can be contested": ownership is no longer settled the moment someone claims. Bots contest when the swing beats what 8● would bank (about 1 contest per 2-player game, 13 turns). The Genius sees contests as plain moves in its imagined turns.

**Skill expression** (paired, 2 players, Genius vs tactician, deals 0–263 with a time cap; 164 paired deals):

| Rules | Genius | Tactician | Gap |
|---|---|---|---|
| Base (0.8) | 60.2% | 50.2% | +10.0 |
| Market, planning picks | 63.7% | 52.7% | +10.9 |
| Burn | 62.7% | 55.7% | +7.0 |
| **Contest** | **73.2%** | **48.8%** | **+24.4 (z≈6)** |

**What it says.** Contest more than doubles the gap and clears the 65% bar by eight points. The reason is the one FOUNDATIONS predicted: it changes what decisions are *about*. A card on the board is now a standing question for both players (take it, protect it, or build so nothing worth taking sits beside your last card), and lookahead pays. Adding options did not help before; adding interaction did.

**Caveats, honestly.** The gap is large partly because the tactician contests by a simple rule and the Genius searches; a human-vs-bot gap may differ. Archetype balance with contest on is **not yet measured** (Warmonger and Cryptkeeper likely gain), and neither are game length or the leader's win rate. So it stays optional. Next: the balance run with contest on, then combine with the market and decide the defaults for 1.0; then Reckonings, now that claims can change hands.

## 4 November 2026 · 0.9, two pillars judged by the mended yardstick

**Burn** (the second edition's "two uses per card", first shape): once a turn, discard a card from hand for a one-time effect set by its suit (Goblet +5●, Tome draw 2, Leaf +2◇, Sceptre claim again, Sword rivals' cards need one fewer enemy this turn, Bone buried under your own card). An optional rule (`burn: true`), with bots, interface and `tests/cs7-burn.js`.

**The Genius plans the new choices.** Its opening lines now include each market card, the blind draw and each burn; before, it left them to the same rule of thumb as every bot. With both rules off its play is unchanged, so the +10 baseline stands.

**Skill expression** (paired, 2 players, Genius vs tactician, deals 0–100 and 1000–1099):

| Rules | Genius | Tactician | Gap | Flips (+/−) |
|---|---|---|---|---|
| Base (0.8) | 60.2% | 50.2% | +10.0 (p≈0.02) | 46 / 26 |
| Market, Genius not planning picks | 55.2% | 52.7% | +2.5 (p≈0.64) | 39 / 34 |
| **Market, Genius planning picks** | **63.7%** | **52.7%** | **+10.9 (p≈0.02)** | 53 / 31 |
| Burn, Genius planning burns | 62.7% | 55.7% | +7.0 (p≈0.11) | 40 / 26 |

**What it says.**
- *The market's choice is real:* planning the picks is worth about 8 points (+2.5 → +10.9), and more deals turn on who sits in the seat (84 flips against 72). But the total gap is level with the base game, not above it: the market adds a decision and removes some of the deal's luck about equally. It stays a candidate: worth keeping if a later pillar makes the picks matter more (influence, where denying a rival their card is worth more).
- *Burn adds nothing measurable.* A suit-wide effect makes every Goblet the same burn, so it is one more near-interchangeable option, which is the diagnosis's very complaint ("many choices, few decisions"). The real version is a burn effect *per card*, chosen so a card's two uses pull against each other. That needs card-by-card design and waits for the card pass.
- Neither moved the number to 65%. Adding options to a turn of parallel solitaire does not, on its own, make decisions matter. Next: **influence** (contested claims), the pillar that changes what decisions are *about*.

## 4 November 2026 · 0.7, no dead cards

You’ll Regret That was the last card that could only be revealed as a reaction; a hand card that often can’t do anything is a design bug (see 0.1's Revenge and Repent). It now also plays normally: 3●, Curse any card next to one of yours so it makes no ●, using the existing Curse machinery (`mods.alsoPlay`). The reaction is unchanged. Tests updated (cs1, qc5) and a new `tests/cs6-regret.js` plays it from hand. Not measured with bots yet; the Genius still needs updating first (see 0.6), so no balance claim is made.

## 4 November 2026 · 0.8, the yardstick mended

(0.7, from another session: You'll Regret That plays from hand, so no card is dead.)

**Why the Genius fell behind, tested.** All against a tactician in the same seat, 2 players, the same deals (150–200 each):

| Genius version | Genius | Tactician | Gap |
|---|---|---|---|
| Its own planning alone, as it was | 49.7% | 55.4% | −5.7 |
| + counts banking in its race model | 46.7% | 55.9% | −9.2 (p≈0.05) |
| + banking and Grounds | 45.8% | 55.5% | −9.7 (p≈0.04) |
| Plays its lines like a tactician, race-model judging (1 deal, 3 lines) | 51.3% | 55.8% | −4.5 |
| Plays its lines like a tactician, tactician judging (1 deal, 3 lines) | 58.6% | 55.4% | +3.2 |
| **The same at full strength (3 deals, 5 lines)** | **60.2%** | **50.2%** | **+10.0 (p≈0.02)** |

Adding the tactician's missing habits to the race model made it worse; the race model itself was the problem under Claudenspiel's rules. The Genius now plays its imagined lines with the tactician's own move choice and judges each end position by the tactician's measure (own ◇, ● per turn and goal cards against the strongest rival's); the imagined deals, the opening lines and the rivals' replies are as before. That is the new default (`GENIUS.policy 'tactician', judge 'diff'`); the race model stays as an option. The fairness test passes unchanged.

**The yardstick works again:** +10 points over a tactician, past the 60% bar. Next: judge the market by it (Genius vs tactician with the market on, against this +10), then the other pillars.

## 4 November 2026 · 0.6, the market on trial, and a broken yardstick

**The market** (the second edition's first pillar) is in, as an optional rule: three face-up cards, and each of a turn's draws is a market card or the top of the deck, taken at any point in the turn. Bots take a market card when its keep value clears a bar, otherwise draw blind.

**Skill expression, measured** (`tools/skill.js`: the same deal played twice, seat X played once by the Genius and once by a tactician, every other seat a tactician; the Genius at a fixed, cheaper setting of 1 world and 3 lines so runs are deterministic and affordable):

| 2 players | Genius wins | Tactician wins | Gap |
|---|---|---|---|
| 0.5 rules (140 deals) | 51.4% | 56.4% | −5.0 |
| With the market (90 deals) | 50.0% | 43.3% | +6.7 |
| Race model refit: hand worth nothing (143) | 45.5% | 56.6% | −11.2 (p≈0.03) |
| Race model refit: hand worth 0.3 (137) | 51.8% | 56.2% | −4.4 |

**The yardstick is broken.** Under Claudenspiel's rules the Genius is no longer stronger than a tactician, so its gap over one can't yet measure how much a rule rewards skill. Refitting its race model to Claudenspiel's own games did not help (pace here is a steady ~9.3◇ a turn and hand size no longer correlates with it, but removing the hand term made the Genius clearly worse). The likelier cause: since 0.2 the tactician gained habits the Genius's own planning only partly has (buying the second claim, laying Grounds for their effect, drawing from the market). The market's +6.7 is within chance.

**Next:** give the Genius's planning the same knowledge (Grounds, the bought claim, market choices inside its imagined turns), confirm it beats a tactician clearly again (target: 60%+ paired), and only then judge the market and the other pillars by skill expression. The market stays optional until then.

## 4 November 2026 · Foundations

Stopped tuning and questioned every base assumption, in [FOUNDATIONS.md](FOUNDATIONS.md). `tools/anatomy.js` records every turn of bot self-play. The diagnosis: parallel solitaire with steady accrual. Every turn adds about 9◇, the best fifth of turns carries only 35% of the points, claims are automatic (exactly one a turn), ● is in surplus, conflict touches 16–19% of turns, and the greedy, tactician and raider bots win about equally. There are many options but few decisions. Thirteen assumptions questioned, eight marked for change, and a second edition planned around five pillars (seasons and Reckonings, influence, cards as currency with two uses each, a market, archetype powers instead of bans).

Four experiments, all switches in the engine and off by default:
- *Flat ● for everyone:* pace unchanged, balance collapses. ● is a balance lever, not a decision.
- *Audits* (suit majorities pay every two rounds): closer 3-player finishes, the early lead holds.
- *Seasons and Reckonings:* turns matter more, but holdings compound; the early leader wins more (76%).
- *Reckonings with every meeple sent home:* no better (75%), balance broken.

The lesson: with equally skilled bots, "the early leader wins" mostly measures how long luck lasts, so it can't be the target. The primary measure for the second edition is skill expression, the Genius's paired win rate over a tactician. Next: measure 0.5's, then prototype the market and two-use cards. No default rule changed today.

*A test fix along the way:* the no-peeking test failed once (2 of 14 positions changed). The cause was the Genius's time budget, not hidden cards: a busy machine weighs fewer imagined deals and can answer differently. The test now gives it unlimited time; it then passes 14 of 14 repeatedly, and still catches the tactician (4 of 14). In play, a slow device can make the Genius choose differently, never unfairly.

## 4 November 2026 · 0.5, a word in your ear

**Four players, measured properly first** (280 games): Hedonist 1.25, Archbishop 1.12, Warmonger 1.12, Philosopher 0.90, Gardener 0.81, Cryptkeeper 0.79; seats even (0.94–1.06). The Hedonist reading matched every earlier 4-player run (1.16–1.33), and it was slightly high at 2 players too. The cause is the mechanism 0.4 used to help the Cathedral: Palace paid 3◇ for every Goblet card someone else owns, and a bigger table puts more of them on the board.

**Changes, and why.**
- *Palace 2◇ per Goblet card not in your Kingdom* (was 3◇). On the same deals: 2 players spread 0.34 → **0.16** (Hedonist 1.11 → 0.95), and the Warmonger's low 2-player numbers (0.80) went with it, to 0.99, with no change to Warcamp. The Hedonist had been the Warmonger's predator.
- *Warcamp 5◇/10◇ tried and dropped.* Tested with the Palace change, it fixed 2 players but sent the Warmonger to 1.50 at 4 players: more players means more Ruins (2.31 a game at 4), so any per-Ruin payout grows with the table, the same trap as Palace.
- *"Why is this good?"*: hovering a hand card on your turn shows its best gain now (◇, ● a turn, the space, and whether it is claimed). It is worked out in the Genius's fair view (KBots.determinize), so cards that draw or reveal can't leak hidden cards into the hint.
- *Animations*: ◇ counters tick up; banked ● fly into the ◇ pile; chevrons around a card one enemy from Overwhelm beat like a heart; the Genius gets a flickering candle while it thinks. All follow the Motion setting (a data-motion attribute on the page) and the system's reduced motion.

**Measured with Palace at 2◇**: 2 players (455 games) Archbishop 0.99 · Cryptkeeper 0.95 · Gardener 1.00 · Hedonist 0.95 · Philosopher 1.11 · Warmonger 0.99. 4 players (143 games) spread 0.45, with Archbishop 0.76 and Warmonger 1.21, too few games to act on.

**Open questions.**
- 4 players needs 500+ games before any 4-player-only change; run it overnight-style next time.
- Hints for cards played from hand (Actions, Blessings) are still missing.

## 3 November 2026 · 0.4, sound, motion and a fairer table

**Changes, and why.**
- *Bots lay Grounds on purpose.* Instead of 0.3's general carefulness (no stronger, and it smothered War), only a move that lays a Grounds card is credited with what it does: shelter for the bot's own endangered cards (Marsh) and pressure on rivals' (Battlefield). Marsh went from 25 to 51 plays per 100 games, Battlefield from 12 to 37; a test checks that a tactician lays its Marsh beside its endangered card.
- *Orchard +1◇ for each Leaf card in the largest region* (the Gardener was down to 0.88). It also gives the Gardener a reason to want Leaf cards, not only any cards. Gardener 0.88 → 0.96.
- *Seat handicap by table size*: 3 players 6 · 4 · 0, 4 players 9 · 6 · 3 · 0, 2 players none. Seat 2 of 3 had read 0.82–0.83 in two runs; now 3-player seats are 0.91–1.11.
- *Cathedral +1◇ for each Sceptre card on the board it doesn't own.* With the Grounds-playing bots the Archbishop fell to 0.74, and the per-size breakdown showed why: it was weak at 3 and 4 players in every run (0.54–0.69), because Sceptre cards are contested at a bigger table. Scoring the board's Sceptre cards (as Palace does for Goblets) grows with the table. Archbishop 0.74 → 0.95.
- *Mausoleum back to 3◇.* With the new bots the 0.3 bonus pushed the Cryptkeeper to 1.20 (1.36 at 3 players); without it, 0.93.
- *Sound and animations* (the UI wishlist's first items): synthesized with Web Audio, off until switched on (Sound box or M); a card landing knocks in its suit's pitch, claims press a seal, banking clinks, Ruins crack, the last round rings a bell and unrolls a banner, the end plays a short fanfare in the winner's mood. Motion: full, calm (or the system's reduced motion) or off. A browser test counted 99 tones and 70 noise bursts in one bot game, with no errors.

**Measured** (836 games, weighted to 3 players: 349 two-player, 376 three-player, 111 four-player): Archbishop 0.95 · Cryptkeeper 0.93 · Gardener 0.96 · Hedonist 1.14 · Philosopher 1.13 · Warmonger 0.90, spread **0.24**. By table size: 3 players is the tightest yet (0.96–1.11); 4 players is the roughest (Cryptkeeper 0.48, Philosopher 1.46) but only 111 games.

**Open questions.**
- Archetype strength depends on table size. Measure 4 players properly (a few hundred games) before touching anything for it.
- Hedonist and Philosopher sit a little high (1.13–1.14).
- Warmonger is low in 2-player games (0.75–0.80 in the last three runs).

## 3 November 2026 · 0.3, the Book of Deeds

**Changes, and why.**
- *The Book of Deeds* (src/deeds.js): 19 deeds checked when a game ends, earned only by the human seats and kept in this browser (`cs.deeds`), with a Deeds page and a toast. The first piece of progression: it rewards trying things (Terraformer, Two Hands, Peacemaker) rather than grinding.
- *Target 52◇* (was 48◇). 0.2's banking and second claims had shortened games to 5 rounds; at 52◇ they are back to 6, with a few more Ruins (1.57 against 1.38 a game) and the same balance.
- *Mausoleum: 3◇ per buried card in the Kingdom, 4◇ for each under the Mausoleum itself.* The Cryptkeeper was lowest at 0.82. Tried three versions: 4◇ for every buried card overshot to 1.18, and 3◇ + 5◇ under the Mausoleum to 1.26 (most burials go under it, through Embalm); 3◇ + 4◇ under it came in at 1.05.
- *Its own icon* and favicon, drawn by tools/logo.js and built into the page.
- *A safety term for the bots* (their own cards at risk of Overwhelm), to make Marsh worth playing. A paired test (494 games, one careful seat against plain bots) found careful play no stronger: 51.6% against 50.6%. But with every bot careful, the Warmonger fell to 0.66, because war stops working against a table that hides. So it is off by default (CS_SAFETY in the simulator); a real table may play more carefully than the bots, and the Warmonger should be watched for that.

**Measured** at 52◇ (1,026 games, 2–4 players): Archbishop 0.97 · Cryptkeeper 1.05 · Gardener 0.88 · Hedonist 1.05 · Philosopher 1.07 · Warmonger 0.99, spread **0.19**. Seats: 2 players 0.97 · 1.03; 3 players 1.02 · 0.83 · 1.15; 4 players 0.92 · 1.13 · 1.10 · 0.85.

**Open questions.**
- The Gardener has drifted down (0.88): the longer game at 52◇ seems to favour other plans.
- 3-player seat 2 at 0.83 in two runs now; seat 3 is high. The seat handicap may want 2◇ and 4◇ rather than 3◇ a step. Measure with a few hundred more 3-player games.
- Bots still play Grounds only incidentally (Marsh about 25 times per 100 games).

## 3 November 2026 · Its own repository

Claudenspiel moved out of Kartenspiel's repository into this one, with its history (`git subtree split`), so the two share no files. `build.sh` now writes `index.html` here, which GitHub Pages serves at https://bradfordbhill.github.io/claudenspiel/; the publish script that pushed a copy is gone. Help's Dithry link goes to Kartenspiel's published Dithry.

## 3 November 2026 · 0.2, ground, gold and the race

**Seat order, measured properly first.** With 630 more 3–4 player games on 0.1, the later seats really did win too often under the last round: 3 players 0.69 · 1.02 · 1.30, 4 players 0.63 · 0.93 · 1.23 · 1.21. Later seats see the score they have to beat, and earlier seats' cards sit open to attack longer. Kartenspiel's Seat start pushed the wrong way (more ● for later seats), so 0.2 does the opposite: earlier seats start with ◇ for every seat after them. Tested 2◇ and 3◇ per seat on the same deals; 3◇ evened it (3 players 1.03 · 0.95 · 1.03, 4 players 1.00 · 1.06 · 0.89 · 1.06). Two players were already even in 0.1, and with 0.2's economy a paired test of 0◇ against 1◇ (850+ games each) confirmed it: 0.99 · 1.01 with none, so two players get no handicap.

**Changes, and why.**
- *Grounds* (Marsh, Battlefield, Crossroads; 2 copies each, deck 122). Kartenspiel listed the Grounds type but had no cards. Terrain gives placement a second dimension: where you build now depends on the land, not only on your neighbours. Grounds are never claimed, never counted as enemies and never Overwhelmed. The archetype ban applies to them too (a Gardener can't lay a Goblet Crossroads); that seemed right, so it stays.
- *Banking* (6● → 1◇, at most 2◇ a turn) and *buying a second claim* (10●). In Kartenspiel about half of all ● went unspent and ● per turn barely changed the scoring pace, because one claim a turn is the limit. Both rules give ● a use.
- *A bought claim can't be paid with Reserves.* The first 0.2 test let Warcamp's Reserves buy a claim nearly every turn: the Warmonger jumped to 1.48. Paid from this turn's ● only, it came back to 1.01.
- *Obelisk* 6◇ (was 8), still doubled when surrounded: the strongest card under every bot in Kartenspiel. *Fountain* 3◇ per Leaf neighbour and any side (was 2◇, north and south only): the weakest card, and it now pairs with Marsh.
- *Race bar* above the board: every player's ◇ on one track to the target, with the last round announced. The wishlist's first UI item.

**Measured** (mixed greedy, tactician and raider bots, 1,146 games of 2–4 players, before the 2-player handicap was set to 0):

| | 0.1 | 0.2 |
|---|---|---|
| Archbishop | 1.05 | 0.96 |
| Cryptkeeper | 1.07 | 0.89 |
| Gardener | 0.99 | 0.97 |
| Hedonist | 1.03 | 1.08 |
| Philosopher | 0.95 | 1.08 |
| Warmonger | 0.91 | 1.01 |
| **Spread** | 0.16 | 0.19 |

Seat index, 0.2: 3 players 1.07 · 0.91 · 1.01; 4 players 1.20 · 0.94 · 0.98 · 0.88 (127 games, so within noise). Median game length 5 rounds (6 in 0.1): banking and second claims speed the race up.

**Open questions.**
- Games are a round shorter. Watch whether 48◇ should rise to 52◇ so the board gets fuller.
- Cryptkeeper slipped to 0.89; next balance pass.
- The bots barely use Grounds. Teach them (the Genius's danger term should see Marsh), then measure the cards properly.

## 3 November 2026 · 0.1, the fork

**Setup.** Forked from Kartenspiel at commit 1b43db7 into `claudenspiel/`, as the offline edition (single player, pass-and-play, sandbox, card builder). No server and no service worker; the GitHub Pages deploy is untouched. Storage keys renamed `ks.*` → `cs.*` so the two games never share saves, settings or painted cards. New logo and colours, so the fork never passes for the original.

**Changes, and why.**
- *116-card deck* (from 81). Kartenspiel's deck runs out at big tables (a reshuffle in 36% of 4-player games and 67% of 5-player games) and every game sees a thin slice of each suit. The copy counts are the ones that tested best in Kartenspiel's deck study: staples ×2–3, the strongest and strangest cards ×1, every suit 18–20 cards, Sceptre Structures 5 → 9 for the Archbishop, Phalanx and Halberd Strike ×2 so Ruins stay as common.
- *The last round.* Reaching 48◇ starts the last round instead of winning at once, so everyone gets the same number of turns; the highest total wins, ties to whoever got there first. It removes the first-player edge at the source.
- *Seat start off by default.* It gave later seats extra ● to make up for moving later; with equal turns that became a double bonus (3-player seat 3 at 1.49 against seat 1 at 0.50 in the first test).
- *Orchard 3◇ a card* (was 4). Gardener was the strongest archetype everywhere (1.44 with the archetype-aware bots, 1.19 with Genius bots).
- *Observatory +10◇ when all six suits are in the Kingdom* (5◇ a suit stays). Philosopher was the weakest (0.76). A first try at 6◇ a suit plus the bonus overshot to 1.25.
- *Revenge and Repent* can also be played from hand (draw 2, discard 1), and *Brambles* can be placed like any Structure. No bot ever played them in 1,000+ Kartenspiel games: a card that is dead in hand is a design bug.

**Measured** (mixed greedy, tactician and raider bots, 2–4 players):

| | Kartenspiel (610 games) | 0.1 first try (393) | 0.1 as shipped (384) |
|---|---|---|---|
| Archbishop | 0.89 | 0.83 | 1.05 |
| Cryptkeeper | 1.01 | 1.06 | 1.07 |
| Gardener | 1.44 | 1.02 | 0.99 |
| Hedonist | 1.01 | 0.98 | 1.03 |
| Philosopher | 0.76 | 1.25 | 0.95 |
| Warmonger | 0.91 | 0.88 | 0.91 |
| **Spread** | **0.68** | 0.42 | **0.16** |

2-player seats are now exactly even (1.00 / 1.00).

**Open questions.**
- In 3- and 4-player games seat 1 still looks weak (3-player: 0.61, 1.07, 1.32 by seat), but with ~100 three-player and ~30 four-player games that is within noise. Next: a few hundred more multi-player games, then decide whether seat 1 needs help (a first-turn card, or the last seat losing its tiebreak).
- All of this is with the quick bots; confirm with Genius-only games before the next balance release.
