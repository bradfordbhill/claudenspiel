/* Kartenspiel — starter data. Card definitions are plain JSON so they can live in a db later. */
var KData = (function () {
  var SUITS = ['Sceptre', 'Goblet', 'Sword', 'Bone', 'Leaf', 'Tome'];
  var TYPES = ['Foundation', 'Structure', 'Grounds', 'Action', 'Blessing', 'Curse'];
  var ALL4 = ['N', 'E', 'S', 'W'];

  // Every card gets every field: defaults first, then the card's own values on top.
  function c(o) {
    var d = {
      id: '', name: '', suit: 'Sceptre', type: 'Structure', cost: 0, copies: 1,
      income: 0, text: '', place: ALL4.slice(), overwhelm: null,
      score: { kind: 'none' }, sees: { area: 'none' }, onPlay: [],
      curse: null, ability: null, perTurn: null, incomePerToken: 0, mods: {},
      archetype: '', weakTo: '', art: '', note: '', burn: null
    };
    for (var k in o) d[k] = o[k];
    return d;
  }

  // The starter library (87 cards in Kartenspiel; Claudenspiel adds its own, such as the Grounds). Card fields:
  //   id                    unique; used in saves and to look the card up
  //   name, suit, type      type is one of TYPES above
  //   cost, income          ● to place it; ● it gives its owner each turn
  //   copies                how many go in the deck (Foundations start in hand instead)
  //   text, note            rules text shown on the card; designer note shown in the library
  //   place                 sides that may touch existing cards: some of N/E/S/W, or 'diag' for corners only
  //   overwhelm             enemy neighbours needed to Overwhelm it; null = default (3, Foundations 8)
  //   score                 how it is worth ◇: { kind, n, m, suit }. Formulas: cardValue0 in engine.js
  //   sees                  what the UI highlights when the card is selected
  //   onPlay                effect steps run when it's played. Handlers: H in engine.js
  //   ability               once-per-turn ability: { kind, pay, gain, ... }
  //   curse                 Curse cards only: { mode: 'under' | 'top', effect, releasedBy }
  //   perTurn, incomePerToken   token growth and ● per token (Acorn)
  //   mods                  special rule flags the engine looks for (adjacentCost, multiClaim, reaction, ...)
  //   archetype, weakTo     Foundations only: the archetype it belongs to, and the suit that archetype can't play
  //   art                   image as a data URL ('' for none)
  //   burn                  its one-time effect when burned from hand (see BURNS below); null burns by its suit
  var STARTER = [
   {
    "id": "mausoleum",
    "name": "Mausoleum",
    "suit": "Bone",
    "type": "Foundation",
    "cost": 0,
    "copies": 1,
    "income": 8,
    "text": "3◇ per buried card in your Kingdom, and 1◇ for every two buried cards elsewhere on the board. You cannot play Leaf cards.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "perBuriedInKingdom",
     "n": 3,
     "o": 0.5
    },
    "sees": {
     "area": "kingdom"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "Cryptkeeper",
    "weakTo": "Leaf",
    "art": "",
    "note": ""
   },
   {
    "id": "burial-rites",
    "name": "Burial Rites",
    "suit": "Bone",
    "type": "Action",
    "cost": 3,
    "copies": 1,
    "income": 0,
    "text": "Pick a Ruined card and flip it back over. Its suit is now Bone.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "board"
    },
    "onPlay": [
     {
      "do": "unruin",
      "setSuit": "Bone"
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "embalm",
    "name": "Embalm",
    "suit": "Bone",
    "type": "Action",
    "cost": 3,
    "copies": 2,
    "income": 0,
    "text": "Bury a card from your hand under your Foundation. Do it twice if you’re the Cryptkeeper.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "bonusArchetype": "Cryptkeeper",
      "bonusN": 2,
      "do": "buryFromHand",
      "n": 1
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "living-death",
    "name": "Living Death",
    "suit": "Bone",
    "type": "Action",
    "cost": 6,
    "copies": 1,
    "income": 0,
    "text": "Draw two buried cards to hand from under unclaimed cards or cards you own.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "drawBuried",
      "n": 2
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "sarcophagus",
    "name": "Sarcophagus",
    "suit": "Bone",
    "type": "Curse",
    "cost": 6,
    "copies": 1,
    "income": 0,
    "text": "Place this card on top of an adjacent card. That card loses its effects and owner. If a Leaf card is played adjacent to this card, destroy the Curse and return the card to its previous owner.",
    "place": [
     "N",
     "E"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "adjacent"
    },
    "onPlay": [
     {
      "area": "adjacent",
      "do": "curse"
     }
    ],
    "curse": {
     "effect": "cover",
     "mode": "top",
     "releasedBy": "Leaf"
    },
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "procession",
    "name": "Procession",
    "suit": "Bone",
    "type": "Action",
    "cost": 3,
    "copies": 2,
    "income": 0,
    "text": "Choose a non-Cryptkeeper player. That player must give you all Bone cards in their hand. If you didn’t choose a player, draw a card.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "takeSuitFromHand",
      "notArchetype": "Cryptkeeper",
      "orDraw": 1,
      "suit": "Bone"
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "obelisk",
    "name": "Obelisk",
    "suit": "Bone",
    "type": "Structure",
    "cost": 16,
    "copies": 1,
    "income": 6,
    "text": "Worth 6◇. Double its value if fully surrounded.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "flatDoubledIfSurrounded",
     "n": 6
    },
    "sees": {
     "area": "adjacent"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "last-will",
    "name": "Last Will and Testament",
    "suit": "Bone",
    "type": "Action",
    "cost": 9,
    "copies": 1,
    "income": 0,
    "text": "Choose a card from your hand and set it aside. You may play it for free next turn.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "setAside"
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": "If you don’t play it on your next turn, it stays in your hand at its normal cost."
   },
   {
    "id": "funeral-pyre",
    "name": "Funeral Pyre",
    "suit": "Bone",
    "type": "Structure",
    "cost": 6,
    "copies": 2,
    "income": 2,
    "text": "Once per turn, you may bury a card from your hand under this card.",
    "place": [
     "E",
     "W",
     "S"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [],
    "curse": null,
    "ability": {
     "kind": "buryHand",
     "pay": 0
    },
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "crumbling-ossuary",
    "name": "Crumbling Ossuary",
    "suit": "Bone",
    "type": "Structure",
    "cost": 9,
    "copies": 2,
    "income": 0,
    "text": "Whenever a non-Cryptkeeper player claims this card or an adjacent card, they lose their remaining ● for their turn.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "flat",
     "n": 6
    },
    "sees": {
     "area": "adjacent"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {
     "claimDrain": "Cryptkeeper"
    },
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "palace",
    "name": "Palace",
    "suit": "Goblet",
    "type": "Foundation",
    "cost": 0,
    "copies": 1,
    "income": 8,
    "text": "4◇ per Goblet card in your Kingdom, 2◇ per Goblet card not in it. You cannot play Sceptre cards.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "perSuitSplit",
     "n": 4,
     "m": 2,
     "suit": "Goblet"
    },
    "sees": {
     "area": "board",
     "suit": "Goblet"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "Hedonist",
    "weakTo": "Sceptre",
    "art": "",
    "note": ""
   },
   {
    "id": "gluttony",
    "name": "Gluttony",
    "suit": "Goblet",
    "type": "Blessing",
    "cost": 3,
    "copies": 2,
    "income": 0,
    "text": "Draw 2 cards, then discard 1. You cannot play this card if you own more than 3 Sceptre cards.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "draw",
      "n": 2
     },
     {
      "do": "discard",
      "n": 1
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {
     "cannotPlayIfOwnMore": {
      "n": 3,
      "suit": "Sceptre"
     }
    },
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": "The library sheet lists this as a Curse; kept as a Blessing because it has no Curse effect."
   },
   {
    "id": "gundy-and-dundy",
    "name": "Gundy and Dundy",
    "suit": "Goblet",
    "type": "Structure",
    "cost": 6,
    "copies": 2,
    "income": 3,
    "text": "Any number of players can claim this card. Worth 8◇, minus 2◇ for each claimant beyond 1.",
    "place": [
     "E",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "flatMinusPerExtraClaimant",
     "m": 2,
     "n": 8
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {
     "multiClaim": true
    },
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "choreography",
    "name": "Choreography and Merriment",
    "suit": "Goblet",
    "type": "Structure",
    "cost": 6,
    "copies": 2,
    "income": 3,
    "text": "1◇ per Goblet card in your Kingdom. Once per turn, you may move this card to an adjacent space.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "perSuitInKingdom",
     "m": 0,
     "n": 1,
     "suit": "Goblet"
    },
    "sees": {
     "area": "adjacent"
    },
    "onPlay": [],
    "curse": null,
    "ability": {
     "kind": "move",
     "pay": 0
    },
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "fairgrounds",
    "name": "Fairgrounds",
    "suit": "Goblet",
    "type": "Structure",
    "cost": 9,
    "copies": 2,
    "income": 3,
    "text": "",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "flat",
     "n": 4
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "secrets-and-whispers",
    "name": "Secrets and Whispers",
    "suit": "Goblet",
    "type": "Action",
    "cost": 6,
    "copies": 1,
    "income": 0,
    "text": "Curse a card adjacent to one of yours. That card cannot generate ●.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "adjacentToOwn"
    },
    "onPlay": [
     {
      "area": "adjacentToOwn",
      "do": "curse"
     }
    ],
    "curse": {
     "effect": "noIncome",
     "mode": "under"
    },
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "den-of-sin",
    "name": "Den of Sin",
    "suit": "Goblet",
    "type": "Structure",
    "cost": 12,
    "copies": 1,
    "income": 6,
    "text": "You may corrupt two adjacent cards. Their suit is now Goblet. 2◇ per adjacent Goblet card.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "perAdjacentSuit",
     "n": 2,
     "suit": "Goblet"
    },
    "sees": {
     "area": "adjacent",
     "suit": "Goblet"
    },
    "onPlay": [
     {
      "area": "adjacent",
      "count": 2,
      "do": "setSuit",
      "optional": true,
      "suit": "Goblet"
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "ballroom",
    "name": "Ballroom",
    "suit": "Goblet",
    "type": "Structure",
    "cost": 12,
    "copies": 2,
    "income": 4,
    "text": "Whenever a card moves adjacent to this card, the owner of Ballroom may draw a card.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "flat",
     "n": 4
    },
    "sees": {
     "area": "adjacent"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {
     "drawOnMoveIn": 1
    },
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "spice-caravan",
    "name": "Spice Caravan",
    "suit": "Goblet",
    "type": "Structure",
    "cost": 3,
    "copies": 1,
    "income": 8,
    "text": "At the end of your turn, this card moves one space East or West. If both spaces are occupied, Spice Caravan is discarded. If it moved successfully, you get 1◇ token.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {
     "caravan": 1
    },
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": "Tries East first, then West."
   },
   {
    "id": "sleeping-giant",
    "name": "Sleeping Giant",
    "suit": "Goblet",
    "type": "Structure",
    "cost": 9,
    "copies": 1,
    "income": 1,
    "text": "If a card moves or is Ruined adjacent to this card: the Sleeping Giant moves into that occupied space, leaving behind all cards that were buried under it. The card that was in that space, and all cards buried under it, are buried under the Sleeping Giant. (Burying invalidates claims.)",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "flat",
     "n": 5
    },
    "sees": {
     "area": "adjacent"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {
     "giant": 1
    },
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": "Moves into the space of the card that moved or was Ruined."
   },
   {
    "id": "orchard",
    "name": "Orchard",
    "suit": "Leaf",
    "type": "Foundation",
    "cost": 0,
    "copies": 1,
    "income": 8,
    "text": "3◇ for each card in the largest contiguous region in your Kingdom, and 1◇ more for each Leaf card in it. You cannot play Goblet cards.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "largestRegion",
     "n": 3,
     "m": 1
    },
    "sees": {
     "area": "kingdom"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "Gardener",
    "weakTo": "Goblet",
    "art": "",
    "note": ""
   },
   {
    "id": "acorn",
    "name": "Acorn",
    "suit": "Leaf",
    "type": "Structure",
    "cost": 6,
    "copies": 2,
    "income": 0,
    "text": "−1◇. At the end of your turn, place 1◇ token on this card. +1● per turn for each token on this card.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "flatPlusTokens",
     "n": -1
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": {
     "token": 1,
     "when": "ownerTurnEnd"
    },
    "incomePerToken": 1,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "irrigation-canals",
    "name": "Irrigation Canals",
    "suit": "Leaf",
    "type": "Structure",
    "cost": 6,
    "copies": 2,
    "income": 0,
    "text": "8◇, minus 1 for each adjacent card not owned by this card’s owner.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "flatMinusPerAdjacentNotOwned",
     "m": 1,
     "n": 8
    },
    "sees": {
     "area": "adjacent"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "turn-the-soil",
    "name": "Turn the Soil",
    "suit": "Leaf",
    "type": "Action",
    "cost": 3,
    "copies": 2,
    "income": 0,
    "text": "Discard your hand. Draw up to your hand size, plus one for every two Leaf cards in your Kingdom (rounded down).",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "discardHand"
     },
     {
      "do": "drawTo",
      "plusPer": {
       "per": 2,
       "suit": "Leaf"
      }
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "burrow",
    "name": "Burrow",
    "suit": "Leaf",
    "type": "Structure",
    "cost": 6,
    "copies": 2,
    "income": 3,
    "text": "1◇ per card north of this card.",
    "place": [
     "N",
     "E",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "perCardNorth",
     "n": 1
    },
    "sees": {
     "area": "north"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "fountain",
    "name": "Fountain",
    "suit": "Leaf",
    "type": "Structure",
    "cost": 6,
    "copies": 2,
    "income": 3,
    "text": "3◇ per adjacent Leaf card.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "perAdjacentSuit",
     "n": 3,
     "suit": "Leaf"
    },
    "sees": {
     "area": "adjacent",
     "suit": "Leaf"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "topiary",
    "name": "Topiary",
    "suit": "Leaf",
    "type": "Structure",
    "cost": 12,
    "copies": 1,
    "income": 0,
    "text": "Copy an adjacent card with a cost up to 12●. This card is still a Leaf card.",
    "place": [
     "E",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "adjacent"
    },
    "onPlay": [
     {
      "area": "adjacent",
      "do": "copy",
      "maxCost": 12
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": "Copies the target’s ◇ value, income and abilities, not its one-time effects."
   },
   {
    "id": "volcanic-soil",
    "name": "Volcanic Soil",
    "suit": "Leaf",
    "type": "Structure",
    "cost": 12,
    "copies": 1,
    "income": 0,
    "text": "When placed: for each non-buried card in the column north of this one, that card’s owner gets +1◇, or +2◇ if the card has any cards buried under it.",
    "place": [
     "N"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "north"
    },
    "onPlay": [
     {
      "buried": 2,
      "do": "northBonusOnce",
      "plain": 1
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "wise-old-tree",
    "name": "The Wise Old Tree",
    "suit": "Leaf",
    "type": "Structure",
    "cost": 6,
    "copies": 1,
    "income": 0,
    "text": "This card cannot be Ruined, Buried, Cursed, or Overwhelmed. Its suit cannot be modified. Cards cannot be placed on top of it. It cannot be claimed, but it does count as part of the Gardener’s Kingdom.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {
     "immune": true,
     "kingdomOf": "Gardener"
    },
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "proliferation",
    "name": "Proliferation",
    "suit": "Leaf",
    "type": "Action",
    "cost": 9,
    "copies": 1,
    "income": 0,
    "text": "Create a copy of a Leaf card in your Kingdom and add it to your hand.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "copyToHand",
      "suit": "Leaf"
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": "Foundations cannot be copied."
   },
   {
    "id": "cathedral",
    "name": "Cathedral",
    "suit": "Sceptre",
    "type": "Foundation",
    "cost": 0,
    "copies": 1,
    "income": 8,
    "text": "6◇ per Sceptre card in your Kingdom, and 1◇ for each Sceptre card on the board that you do not own. You cannot play Tome cards.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "perSuitSplit",
     "n": 6,
     "m": 1,
     "suit": "Sceptre"
    },
    "sees": {
     "area": "kingdom",
     "suit": "Sceptre"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "Archbishop",
    "weakTo": "Tome",
    "art": "",
    "note": "Assumed “each Sceptre card” means Sceptre cards in your Kingdom."
   },
   {
    "id": "communion",
    "name": "Communion",
    "suit": "Sceptre",
    "type": "Structure",
    "cost": 9,
    "copies": 1,
    "income": 3,
    "text": "Draw a card, then discard a card.",
    "place": [
     "N",
     "S"
    ],
    "overwhelm": null,
    "score": {
     "kind": "flat",
     "n": 5
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "draw",
      "n": 1
     },
     {
      "do": "discard",
      "n": 1
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "absolution",
    "name": "Absolution",
    "suit": "Sceptre",
    "type": "Action",
    "cost": 6,
    "copies": 1,
    "income": 0,
    "text": "If an adjacent card is Cursed, replace the Curse with this card, destroying it. You may change the card’s suit.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "adjacent"
    },
    "onPlay": [
     {
      "area": "adjacent",
      "chooseSuit": true,
      "do": "removeCurse"
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "convert",
    "name": "Convert",
    "suit": "Sceptre",
    "type": "Action",
    "cost": 6,
    "copies": 2,
    "income": 0,
    "text": "A card adjacent to a card you own has its suit changed to your choice of suit.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "adjacentToOwn"
    },
    "onPlay": [
     {
      "area": "adjacentToOwn",
      "do": "setSuit",
      "suit": "choose"
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "inquisition",
    "name": "Inquisition",
    "suit": "Sceptre",
    "type": "Action",
    "cost": 6,
    "copies": 1,
    "income": 0,
    "text": "Choose a suit. Discard cards from the top of the deck until you reveal one of that suit. Draw it to hand.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "searchSuit",
      "rest": "discard"
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "sanctuary",
    "name": "Sanctuary",
    "suit": "Sceptre",
    "type": "Structure",
    "cost": 12,
    "copies": 3,
    "income": 6,
    "text": "",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "flat",
     "n": 4
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "lay-on-hands",
    "name": "Lay on Hands",
    "suit": "Sceptre",
    "type": "Action",
    "cost": 9,
    "copies": 1,
    "income": 0,
    "text": "Remove a Curse from a card you own.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "area": "kingdom",
      "do": "removeCurse"
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "tithing-hall",
    "name": "Tithing Hall",
    "suit": "Sceptre",
    "type": "Structure",
    "cost": 12,
    "copies": 1,
    "income": 8,
    "text": "Once per turn, you may convert a card adjacent to a card you own to your choice of suit for 6●.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "adjacentToOwn"
    },
    "onPlay": [],
    "curse": null,
    "ability": {
     "area": "adjacentToOwn",
     "kind": "convert",
     "pay": 6
    },
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "tithe",
    "name": "Tithe",
    "suit": "Sceptre",
    "type": "Action",
    "cost": 12,
    "copies": 1,
    "income": 0,
    "text": "Choose a card on the field with at least 2 neighboring Sceptre cards. The owner of that card chooses two cards, then lets you pick a random one to put in your hand.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "tithe",
      "need": 2,
      "suit": "Sceptre"
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "confessional",
    "name": "Confessional",
    "suit": "Sceptre",
    "type": "Structure",
    "cost": 15,
    "copies": 2,
    "income": 6,
    "text": "On their turn, any player may turn in a Curse (from a Cursed card on the board, or from their hand). They gain 3◇, and the Archbishop takes the Curse into their hand.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "flat",
     "m": 0,
     "n": 4,
     "suit": "Sceptre"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [],
    "curse": null,
    "ability": {
     "kind": "confess",
     "pay": 0,
     "anyPlayer": true,
     "gain": 3,
     "toArchetype": "Archbishop"
    },
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": "The Archbishop can only turn in Curses from the board."
   },
   {
    "id": "flying-buttresses",
    "name": "Flying Buttresses",
    "suit": "Sceptre",
    "type": "Structure",
    "cost": 15,
    "copies": 2,
    "income": 8,
    "text": "This card cannot be Buried.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "flat",
     "n": 6
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {
     "unburiable": true
    },
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "warcamp",
    "name": "Warcamp",
    "suit": "Sword",
    "type": "Foundation",
    "cost": 0,
    "copies": 1,
    "income": 8,
    "text": "4◇ tokens per card you Ruin and 8◇ tokens per card you Overwhelm, paid when it happens. Each time, you also gain 12 Reserves: ● that stay until you spend them. You cannot play Bone cards.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {
     "payoutOnOverwhelm": 8,
     "payoutOnRuin": 4,
     "reserveOnRuin": 12
    },
    "archetype": "Warmonger",
    "weakTo": "Bone",
    "art": "",
    "note": ""
   },
   {
    "id": "phalanx",
    "name": "Phalanx",
    "suit": "Sword",
    "type": "Action",
    "cost": 6,
    "copies": 2,
    "income": 0,
    "text": "Ruin an adjacent non-Bone card.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "adjacent"
    },
    "onPlay": [
     {
      "area": "adjacent",
      "do": "ruin",
      "notSuit": "Bone"
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "encampment",
    "name": "Encampment",
    "suit": "Sword",
    "type": "Structure",
    "cost": 9,
    "copies": 2,
    "income": 6,
    "text": "This card requires 1 additional card to Overwhelm it.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": 4,
    "score": {
     "kind": "flat",
     "n": 2
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "halberd-strike",
    "name": "Halberd Strike",
    "suit": "Sword",
    "type": "Action",
    "cost": 6,
    "copies": 2,
    "income": 0,
    "text": "Ruin a card adjacent to a card you own.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "adjacentToOwn"
    },
    "onPlay": [
     {
      "area": "adjacentToOwn",
      "do": "ruin"
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "portcullis",
    "name": "Portcullis",
    "suit": "Sword",
    "type": "Structure",
    "cost": 9,
    "copies": 1,
    "income": 0,
    "text": "Choose a card adjacent to a card you own. That card’s owner discards down to 3 cards in hand.",
    "place": [
     "N",
     "S"
    ],
    "overwhelm": null,
    "score": {
     "kind": "flat",
     "n": 4
    },
    "sees": {
     "area": "adjacentToOwn"
    },
    "onPlay": [
     {
      "area": "adjacentToOwn",
      "do": "discardDownTo",
      "n": 3
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "trebuchet",
    "name": "Trebuchet",
    "suit": "Sword",
    "type": "Structure",
    "cost": 12,
    "copies": 1,
    "income": 0,
    "text": "Ruin a chosen card 3 spaces away (orthogonally).",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "flat",
     "n": 4
    },
    "sees": {
     "area": "ring3"
    },
    "onPlay": [
     {
      "area": "ring3",
      "do": "ruin"
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "watchtower",
    "name": "Watchtower",
    "suit": "Sword",
    "type": "Structure",
    "cost": 18,
    "copies": 1,
    "income": 0,
    "text": "Playing adjacent to this card costs 3● more.",
    "place": "diag",
    "overwhelm": null,
    "score": {
     "kind": "flat",
     "n": 6
    },
    "sees": {
     "area": "adjacent"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {
     "adjacentCost": 3
    },
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "seizure",
    "name": "Seizure",
    "suit": "Sword",
    "type": "Action",
    "cost": 3,
    "copies": 1,
    "income": 0,
    "text": "Name a suit, then reveal cards from the deck until you reveal one of that suit. Draw it to hand.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "searchSuit",
      "rest": "bottom"
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": "The other revealed cards go to the bottom of the deck."
   },
   {
    "id": "rear-guard",
    "name": "Rear Guard",
    "suit": "Sword",
    "type": "Structure",
    "cost": 8,
    "copies": 2,
    "income": 6,
    "text": "If a card adjacent (or diagonally adjacent) to this card would be Ruined, the owner of this card may choose to swap. If they did, Rear Guard switches places with the targeted card and is Ruined instead.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "flat",
     "n": 4
    },
    "sees": {
     "area": "surround8"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {
     "guard": 1
    },
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": "Swaps automatically when the targeted card belongs to Rear Guard’s owner."
   },
   {
    "id": "revenge",
    "name": "Revenge",
    "suit": "Sword",
    "type": "Action",
    "cost": 0,
    "copies": 1,
    "income": 0,
    "text": "If a card you own is Overwhelmed, you may reveal this card from your hand. If you did, change the suit of two cards adjacent to the Overwhelmed card to a suit of your choosing. Or play it from your hand: draw 2 cards, then discard 1.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "draw",
      "n": 2
     },
     {
      "do": "discard",
      "n": 1
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {
     "reaction": "overwhelmed",
     "alsoPlay": true
    },
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": "Only usable as a reaction. It is discarded after use."
   },
   {
    "id": "observatory",
    "name": "Observatory",
    "suit": "Tome",
    "type": "Foundation",
    "cost": 0,
    "copies": 1,
    "income": 8,
    "text": "5◇ for each different suit in your Kingdom, and 10◇ more when all six are there. You cannot play Sword cards.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "perDistinctSuitInKingdom",
     "n": 5,
     "m": 10
    },
    "sees": {
     "area": "kingdom"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "Philosopher",
    "weakTo": "Sword",
    "art": "",
    "note": ""
   },
   {
    "id": "eureka",
    "name": "Eureka",
    "suit": "Tome",
    "type": "Action",
    "cost": 3,
    "copies": 1,
    "income": 0,
    "text": "Chosen player reveals their hand.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "revealHand"
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "hilltop-relic",
    "name": "Hilltop Relic",
    "suit": "Tome",
    "type": "Structure",
    "cost": 18,
    "copies": 1,
    "income": 0,
    "text": "Once per turn, you may exchange 12● for 2◇.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [],
    "curse": null,
    "ability": {
     "gain": 2,
     "kind": "exchange",
     "pay": 12
    },
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "public-forum",
    "name": "Public Forum",
    "suit": "Tome",
    "type": "Structure",
    "cost": 12,
    "copies": 2,
    "income": 6,
    "text": "4◇ for each adjacent Tome card.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "perAdjacentSuit",
     "n": 4,
     "suit": "Tome"
    },
    "sees": {
     "area": "adjacent",
     "suit": "Tome"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "reconstructed-map",
    "name": "Reconstructed Map",
    "suit": "Tome",
    "type": "Structure",
    "cost": 12,
    "copies": 1,
    "income": 0,
    "text": "Draw a card, then discard a card.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "flat",
     "n": 8
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "draw",
      "n": 1
     },
     {
      "do": "discard",
      "n": 1
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "watchmakers-shop",
    "name": "Watchmaker’s Shop",
    "suit": "Tome",
    "type": "Structure",
    "cost": 12,
    "copies": 1,
    "income": 3,
    "text": "When this card becomes fully surrounded, rotate all surrounding cards clockwise once.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "flat",
     "n": 4
    },
    "sees": {
     "area": "adjacent"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {
     "surroundRotate": true
    },
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "death-ray",
    "name": "Death Ray",
    "suit": "Tome",
    "type": "Structure",
    "cost": 9,
    "copies": 1,
    "income": 3,
    "text": "If you own at least 2 adjacent cards, Ruin the card directly east.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "flat",
     "n": 3
    },
    "sees": {
     "area": "east1"
    },
    "onPlay": [
     {
      "area": "east1",
      "auto": true,
      "do": "ruin",
      "ownAdjacentAtLeast": 2
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "alchemy-lab",
    "name": "Alchemy Lab",
    "suit": "Tome",
    "type": "Structure",
    "cost": 6,
    "copies": 1,
    "income": 0,
    "text": "If this card is surrounded by three or more cards of the same suit, you may choose three different suits and assign them to those three cards.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "adjacent"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {
     "alchemy": 3
    },
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "errata",
    "name": "Errata",
    "suit": "Tome",
    "type": "Action",
    "cost": 3,
    "copies": 2,
    "income": 0,
    "text": "You may move one of your deployed meeples to a claimable card anywhere on the board.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "moveMeeple"
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "university",
    "name": "University",
    "suit": "Tome",
    "type": "Structure",
    "cost": 12,
    "copies": 2,
    "income": 6,
    "text": "Once per turn, you may offer to swap one of your meeples with an opponent’s. They may deny your request. If they do, place one meeple from your bank onto this card.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "flat",
     "n": 4
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [],
    "curse": null,
    "ability": {
     "kind": "swapMeeple",
     "pay": 0
    },
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": "A meeple placed on University stays there until University leaves play."
   },
   {
    "id": "overgrowth",
    "name": "Overgrowth",
    "suit": "Leaf",
    "type": "Structure",
    "cost": 12,
    "copies": 1,
    "income": 6,
    "text": "Choose a Ruined or Overwhelmed card adjacent to a Leaf card. That card is discarded and replaced with this one, unless it would be Overwhelmed by being placed there.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "flat",
     "n": 4
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "overgrow"
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "mildew",
    "name": "Mildew",
    "suit": "Leaf",
    "type": "Curse",
    "cost": 3,
    "copies": 1,
    "income": 0,
    "text": "Choose any card adjacent to a Leaf card. That card’s ◇ value is halved, rounded down.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "curse",
      "area": "adjacentToSuit",
      "suit": "Leaf"
     }
    ],
    "curse": {
     "mode": "under",
     "effect": "halveValue"
    },
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "intoxicate",
    "name": "Intoxicate",
    "suit": "Goblet",
    "type": "Curse",
    "cost": 3,
    "copies": 1,
    "income": 0,
    "text": "Choose a card adjacent to a Goblet card. That card’s Overwhelm number is reduced by 1, but its ● production is increased by 3 per turn.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "curse",
      "area": "adjacentToSuit",
      "suit": "Goblet"
     }
    ],
    "curse": {
     "mode": "under",
     "effect": "intoxicate"
    },
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "fortune-teller",
    "name": "Fortune Teller",
    "suit": "Goblet",
    "type": "Curse",
    "cost": 3,
    "copies": 1,
    "income": 0,
    "text": "Choose a suit. Reveal the top card of the deck. If it is of your chosen suit, you may Curse a card adjacent to a card you own, making it unable to produce ●.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "fortune"
     },
     {
      "do": "curse",
      "area": "adjacentToOwn",
      "requires": "fortuneOk",
      "optional": true,
      "prompt": "The fortune holds: Curse a card next to one of yours (it will produce no ●), or Skip."
     }
    ],
    "curse": {
     "mode": "under",
     "effect": "noIncome"
    },
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": "The revealed card stays on top of the deck."
   },
   {
    "id": "tunnel",
    "name": "Tunnel",
    "suit": "Sword",
    "type": "Curse",
    "cost": 6,
    "copies": 1,
    "income": 0,
    "text": "Choose a card adjacent to a Sword card you own. Any cards buried underneath that card are removed and the card loses all Defense tokens.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "curse",
      "area": "adjacentToOwnSuit",
      "suit": "Sword",
      "pierce": true
     },
     {
      "do": "curseExtra",
      "kind": "tunnel"
     }
    ],
    "curse": {
     "mode": "under",
     "effect": "none"
    },
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": "Defense tokens do not stop Tunnel."
   },
   {
    "id": "usurp",
    "name": "Usurp",
    "suit": "Sword",
    "type": "Curse",
    "cost": 6,
    "copies": 1,
    "income": 0,
    "text": "You may claim a card adjacent to a card you own, even if it has been claimed already. This does not remove the original claimant.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "curse",
      "area": "adjacentToOwn"
     },
     {
      "do": "curseExtra",
      "kind": "usurp"
     }
    ],
    "curse": {
     "mode": "under",
     "effect": "none"
    },
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "ravens-beak",
    "name": "Raven’s Beak",
    "suit": "Bone",
    "type": "Curse",
    "cost": 3,
    "copies": 1,
    "income": 0,
    "text": "Choose a card adjacent to a Bone card you own. That card’s Overwhelm number is reduced by 1.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "curse",
      "area": "adjacentToOwnSuit",
      "suit": "Bone"
     }
    ],
    "curse": {
     "mode": "under",
     "effect": "owMinus"
    },
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "eye-of-newt",
    "name": "Eye of Newt",
    "suit": "Bone",
    "type": "Curse",
    "cost": 6,
    "copies": 1,
    "income": 0,
    "text": "Choose a card with at least three empty adjacent spaces. Those spaces now cost 3● more to place a card in.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "curse",
      "area": "emptyAround3"
     },
     {
      "do": "curseExtra",
      "kind": "tax"
     }
    ],
    "curse": {
     "mode": "under",
     "effect": "tax"
    },
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "exile",
    "name": "Exile",
    "suit": "Sceptre",
    "type": "Curse",
    "cost": 6,
    "copies": 1,
    "income": 0,
    "text": "Choose a card adjacent to a Sceptre card you own. That card loses its claimant and the meeple is returned to its owner.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "curse",
      "area": "adjacentToOwnSuit",
      "suit": "Sceptre"
     },
     {
      "do": "curseExtra",
      "kind": "exile"
     }
    ],
    "curse": {
     "mode": "under",
     "effect": "none"
    },
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "youll-regret-that",
    "name": "You’ll Regret That",
    "suit": "Sceptre",
    "type": "Curse",
    "cost": 3,
    "copies": 1,
    "income": 0,
    "text": "When a Structure is used to Ruin a card you own, you may play this from your hand to Curse that Structure. That Structure can no longer produce ●. Or play it on your turn: choose any card next to one of yours; it produces no ●.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "curse",
      "area": "adjacentToOwn"
     }
    ],
    "curse": {
     "mode": "under",
     "effect": "noIncome"
    },
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {
     "reaction": "ruinedByStructure",
     "alsoPlay": true
    },
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": "Free as a reaction on another player’s turn; 3● to play from your hand."
   },
   {
    "id": "overwhelming-evidence",
    "name": "Overwhelming Evidence",
    "suit": "Tome",
    "type": "Action",
    "cost": 18,
    "copies": 1,
    "income": 0,
    "text": "Flip over a Ruined or Overwhelmed card. Its suit is now Tome. You may claim it.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "unruin",
      "setSuit": "Tome"
     },
     {
      "do": "offerClaim"
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "deep-thought",
    "name": "Deep Thought",
    "suit": "Tome",
    "type": "Curse",
    "cost": 3,
    "copies": 1,
    "income": 0,
    "text": "Choose a card adjacent to a Tome card you own. That card’s ● production is halved, rounded up.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "curse",
      "area": "adjacentToOwnSuit",
      "suit": "Tome"
     }
    ],
    "curse": {
     "mode": "under",
     "effect": "halveIncome"
    },
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "brambles",
    "name": "Brambles",
    "suit": "Leaf",
    "type": "Structure",
    "cost": 0,
    "copies": 1,
    "income": 2,
    "text": "Play it like any Structure, or: if a card is one away from being Overwhelmed, you may play Brambles on top of it. The targeted card and all cards buried under it are now buried under Brambles. Costs 3● less next turn.",
    "place": [
     "E",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "flat",
     "n": 2
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {
     "reaction": "oneAway",
     "alsoPlay": true
    },
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": "Played as a reaction on another player’s turn. Instead of a cost, your next turn starts with 3● less. You claim Brambles if you have a meeple."
   },
   {
    "id": "royal-seal",
    "name": "Royal Seal",
    "suit": "Goblet",
    "type": "Action",
    "cost": 6,
    "copies": 1,
    "income": 0,
    "text": "You may claim any unclaimed card. That card’s placement effect is triggered when you claim it.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "royalClaim"
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": "Only Structures with a placement effect re-trigger. Does not use your claim for the turn."
   },
   {
    "id": "artillery",
    "name": "Artillery",
    "suit": "Sword",
    "type": "Structure",
    "cost": 8,
    "copies": 2,
    "income": 4,
    "text": "Once per turn, you may spend 6● to Ruin an opponent’s card adjacent to a Sword card you own.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "flat",
     "n": 2
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [],
    "curse": null,
    "ability": {
     "kind": "artillery",
     "pay": 6,
     "suit": "Sword"
    },
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "decay",
    "name": "Decay",
    "suit": "Bone",
    "type": "Structure",
    "cost": 3,
    "copies": 2,
    "income": 0,
    "text": "When placed: place a Decay token on an adjacent card.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "decayToken"
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": "PLACEHOLDER: cost, value and what a Decay token does are not defined yet. The token is tracked but has no effect."
   },
   {
    "id": "scrying-pool",
    "name": "Scrying Pool",
    "suit": "Tome",
    "type": "Structure",
    "cost": 6,
    "copies": 3,
    "income": 2,
    "text": "Once per turn, for 3●: choose a card you own and activate its placement effect an additional time.",
    "place": [
     "N",
     "S"
    ],
    "overwhelm": null,
    "score": {
     "kind": "flat",
     "n": 2
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [],
    "curse": null,
    "ability": {
     "kind": "scry",
     "pay": 3
    },
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": "Only Structures with a placement effect."
   },
   {
    "id": "repent",
    "name": "Repent",
    "suit": "Sceptre",
    "type": "Action",
    "cost": 0,
    "copies": 1,
    "income": 0,
    "text": "If an opponent Ruins or Overwhelms a card, you may Ruin a card adjacent to a card you own that belongs to that player. Costs 3● less next turn. Or play it from your hand: draw 2 cards, then discard 1.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "draw",
      "n": 2
     },
     {
      "do": "discard",
      "n": 1
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {
     "reaction": "opponentRuins",
     "alsoPlay": true
    },
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": "Played as a reaction. Instead of a cost, your next turn starts with 3● less."
   },
   {
    "id": "front-lines",
    "name": "Front Lines",
    "suit": "Sword",
    "type": "Structure",
    "cost": 8,
    "copies": 2,
    "income": 4,
    "text": "2◇ for each adjacent (or diagonally adjacent) card owned by an opponent.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "perSurroundOpp",
     "n": 2
    },
    "sees": {
     "area": "surround8"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "vineyard",
    "name": "Vineyard",
    "suit": "Goblet",
    "type": "Structure",
    "cost": 8,
    "copies": 2,
    "income": 4,
    "text": "2◇ for each adjacent or buried Leaf card.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "perAdjOrBuriedSuit",
     "n": 2,
     "suit": "Leaf"
    },
    "sees": {
     "area": "adjacent",
     "suit": "Leaf"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "post-office",
    "name": "Post Office",
    "suit": "Tome",
    "type": "Structure",
    "cost": 8,
    "copies": 2,
    "income": 4,
    "text": "2◇ for each adjacent or buried card of a different suit.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "perAdjOrBuriedOtherSuit",
     "n": 2
    },
    "sees": {
     "area": "adjacent"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": "Different from Post Office’s own suit (Tome)."
   },
   {
    "id": "bread-and-circuses",
    "name": "Bread and Circuses",
    "suit": "Goblet",
    "type": "Action",
    "cost": 6,
    "copies": 1,
    "income": 0,
    "text": "Choose a card. Earn 1◇ for each consecutive non-Ruined card to the East of that card.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "eastChain"
     }
    ],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "flowers",
    "name": "Flowers",
    "suit": "Bone",
    "type": "Blessing",
    "cost": 3,
    "copies": 2,
    "income": 0,
    "text": "The card under which Flowers is buried permanently produces 3 additional ● per turn.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {
     "burialEffect": {
      "ap": 3
     }
    },
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "eye-for-an-eye",
    "name": "Eye for an Eye",
    "suit": "Sceptre",
    "type": "Blessing",
    "cost": 3,
    "copies": 2,
    "income": 0,
    "text": "The card under which Eye for an Eye is buried is permanently worth 3 additional ◇.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {
     "burialEffect": {
      "vp": 3
     }
    },
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "destroying-angel",
    "name": "Destroying Angel",
    "suit": "Leaf",
    "type": "Curse",
    "cost": 8,
    "copies": 1,
    "income": 0,
    "text": "Ruin a card adjacent to a Leaf card you own.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [
     {
      "do": "ruin",
      "area": "adjacentToOwnSuit",
      "suit": "Leaf",
      "asCurse": true
     }
    ],
    "curse": {
     "mode": "under",
     "effect": "none"
    },
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {},
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": ""
   },
   {
    "id": "standard-bearer",
    "name": "Standard Bearer",
    "suit": "Sword",
    "type": "Blessing",
    "cost": 6,
    "copies": 1,
    "income": 0,
    "text": "The card under which Standard Bearer is buried cannot be Ruined or Overwhelmed.",
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "none"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "mods": {
     "burialEffect": {
      "protect": true
     }
    },
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": "PLACEHOLDER cost (the sheet gave none). The protection ends if Standard Bearer is unburied."
   },
   {
    "type": "Grounds",
    "copies": 2,
    "income": 0,
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "adjacent"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": "Claudenspiel 0.2: the first Grounds. Shelter for a crowded Kingdom.",
    "id": "marsh",
    "name": "Marsh",
    "suit": "Leaf",
    "cost": 6,
    "mods": {
     "owShift": 1
    },
    "text": "Grounds: nobody claims it, and it never counts as an enemy. Cards next to it need one more enemy to be Overwhelmed."
   },
   {
    "type": "Grounds",
    "copies": 2,
    "income": 0,
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "adjacent"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": "Claudenspiel 0.2: lay it beside a rival's best card.",
    "id": "battlefield",
    "name": "Battlefield",
    "suit": "Sword",
    "cost": 6,
    "mods": {
     "owShift": -1
    },
    "text": "Grounds: nobody claims it, and it never counts as an enemy. Cards next to it need one fewer enemy to be Overwhelmed."
   },
   {
    "type": "Grounds",
    "copies": 2,
    "income": 0,
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "adjacent"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": "Claudenspiel 0.2: open to everyone, so place it where you will build next.",
    "id": "crossroads",
    "name": "Crossroads",
    "suit": "Goblet",
    "cost": 3,
    "mods": {
     "adjacentCost": -3
    },
    "text": "Grounds: nobody claims it, and it never counts as an enemy. Placing a card next to it costs 3● less."
   },
   {
    "type": "Grounds",
    "copies": 2,
    "income": 0,
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "adjacent"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": "Claudenspiel 1.0: a reading room anyone may use. Build around it early.",
    "id": "library",
    "name": "Library",
    "suit": "Tome",
    "cost": 5,
    "mods": {
     "libraryDraw": 1
    },
    "text": "Grounds: nobody claims it, and it never counts as an enemy. Placing a card next to it draws you a card (once a turn)."
   },
   {
    "type": "Grounds",
    "copies": 2,
    "income": 0,
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "adjacent"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": "Claudenspiel 1.0: old dead, honoured. The Cryptkeeper's ground.",
    "id": "barrow",
    "name": "Barrow",
    "suit": "Bone",
    "cost": 5,
    "mods": {
     "barrowVP": 2
    },
    "text": "Grounds: nobody claims it, and it never counts as an enemy. Whenever a card is buried under a card next to it, the player burying it banks 2◇."
   },
   {
    "type": "Grounds",
    "copies": 2,
    "income": 0,
    "place": [
     "N",
     "E",
     "S",
     "W"
    ],
    "overwhelm": null,
    "score": {
     "kind": "none"
    },
    "sees": {
     "area": "adjacent"
    },
    "onPlay": [],
    "curse": null,
    "ability": null,
    "perTurn": null,
    "incomePerToken": 0,
    "archetype": "",
    "weakTo": "",
    "art": "",
    "note": "Claudenspiel 1.0: holy ground. A wall against contest, open to anyone who builds beside it.",
    "id": "shrine",
    "name": "Shrine",
    "suit": "Sceptre",
    "cost": 6,
    "mods": {
     "peace": 1
    },
    "text": "Grounds: nobody claims it, and it never counts as an enemy. Cards next to it keep the Shrine's peace: they can't be contested or Cursed."
   }
  ].map(c);

  // Per-card burns (Claudenspiel 1.0, second edition): once a turn a card in hand may be burned (discarded) for its own
  // one-time effect instead of being built. Each suit keeps its voice (Goblet ●, Tome cards, Leaf ◇, Sceptre claims and
  // protection, Sword war, Bone burial), and each card's burn pulls against its lasting use: the dearer the build, the
  // richer the burn, and many burns read the board. Steps, run in order (Engine: burnSteps, runBurn):
  //   coin n · draw n · bank n◇ · cheap n (next card placed this turn costs n● less) · meeple (+1 meeple for good)
  //   per {of, suit, n, max}: bank n◇ for each of: 'mine' your cards of suit · 'board' cards of suit anywhere ·
  //        'ruined' Ruined cards on the board · 'buried' buried cards in your Kingdom · 'suits' suits in your Kingdom
  //   reclaim (claim again this turn) · sword (rivals' cards need one fewer enemy to be Overwhelmed this turn)
  //   bury (it goes under a card of your Kingdom instead of the discard) · ward (a card of your Kingdom can't be
  //   Ruined, Overwhelmed, contested or Cursed until your next turn)
  var BURNS = {
    'burial-rites': [{ k: 'bury' }, { k: 'draw', n: 1 }],
    'embalm': [{ k: 'bury' }, { k: 'draw', n: 1 }],
    'living-death': [{ k: 'per', of: 'buried', n: 1, max: 4 }],
    'sarcophagus': [{ k: 'bury' }, { k: 'bank', n: 1 }],
    'procession': [{ k: 'draw', n: 1 }, { k: 'coin', n: 3 }],
    'obelisk': [{ k: 'bury' }, { k: 'bank', n: 2 }],
    'last-will': [{ k: 'draw', n: 1 }, { k: 'cheap', n: 6 }],
    'funeral-pyre': [{ k: 'bury' }, { k: 'coin', n: 2 }],
    'crumbling-ossuary': [{ k: 'per', of: 'ruined', n: 1, max: 4 }],
    'ravens-beak': [{ k: 'sword' }, { k: 'coin', n: 2 }],
    'eye-of-newt': [{ k: 'coin', n: 5 }],
    'flowers': [{ k: 'bury' }, { k: 'coin', n: 3 }],
    'decay': [{ k: 'sword' }, { k: 'bank', n: 1 }],
    'barrow': [{ k: 'bury' }, { k: 'coin', n: 2 }],
    'gluttony': [{ k: 'coin', n: 4 }, { k: 'draw', n: 1 }],
    'gundy-and-dundy': [{ k: 'coin', n: 6 }],
    'choreography': [{ k: 'per', of: 'mine', suit: 'Goblet', n: 1, max: 4 }, { k: 'coin', n: 2 }],
    'fairgrounds': [{ k: 'coin', n: 7 }],
    'secrets-and-whispers': [{ k: 'draw', n: 1 }, { k: 'cheap', n: 4 }],
    'den-of-sin': [{ k: 'per', of: 'board', suit: 'Goblet', n: 1, max: 4 }],
    'ballroom': [{ k: 'draw', n: 2 }, { k: 'coin', n: 2 }],
    'spice-caravan': [{ k: 'coin', n: 8 }],
    'sleeping-giant': [{ k: 'meeple' }, { k: 'coin', n: 2 }],
    'intoxicate': [{ k: 'coin', n: 5 }],
    'fortune-teller': [{ k: 'draw', n: 1 }, { k: 'coin', n: 2 }],
    'royal-seal': [{ k: 'reclaim' }],
    'vineyard': [{ k: 'per', of: 'mine', suit: 'Leaf', n: 1, max: 4 }, { k: 'coin', n: 2 }],
    'bread-and-circuses': [{ k: 'bank', n: 1 }, { k: 'coin', n: 3 }],
    'crossroads': [{ k: 'cheap', n: 6 }],
    'acorn': [{ k: 'bank', n: 1 }, { k: 'coin', n: 2 }],
    'irrigation-canals': [{ k: 'per', of: 'mine', suit: 'Leaf', n: 1, max: 4 }],
    'turn-the-soil': [{ k: 'draw', n: 2 }],
    'burrow': [{ k: 'bank', n: 1 }, { k: 'coin', n: 3 }],
    'fountain': [{ k: 'bank', n: 1 }, { k: 'draw', n: 1 }],
    'topiary': [{ k: 'bank', n: 2 }],
    'volcanic-soil': [{ k: 'per', of: 'buried', n: 1, max: 4 }],
    'wise-old-tree': [{ k: 'ward' }],
    'proliferation': [{ k: 'draw', n: 1 }, { k: 'bank', n: 1 }],
    'overgrowth': [{ k: 'per', of: 'ruined', n: 1, max: 4 }],
    'mildew': [{ k: 'sword' }, { k: 'bank', n: 1 }],
    'brambles': [{ k: 'ward' }],
    'destroying-angel': [{ k: 'sword' }, { k: 'coin', n: 3 }],
    'marsh': [{ k: 'ward' }, { k: 'coin', n: 2 }],
    'communion': [{ k: 'reclaim' }, { k: 'draw', n: 1 }],
    'absolution': [{ k: 'ward' }, { k: 'coin', n: 2 }],
    'convert': [{ k: 'reclaim' }],
    'inquisition': [{ k: 'draw', n: 2 }],
    'sanctuary': [{ k: 'ward' }, { k: 'coin', n: 3 }],
    'lay-on-hands': [{ k: 'ward' }, { k: 'draw', n: 1 }],
    'tithing-hall': [{ k: 'per', of: 'board', suit: 'Sceptre', n: 1, max: 4 }],
    'tithe': [{ k: 'bank', n: 2 }],
    'confessional': [{ k: 'meeple' }, { k: 'coin', n: 3 }],
    'flying-buttresses': [{ k: 'ward' }, { k: 'coin', n: 3 }],
    'exile': [{ k: 'reclaim' }],
    'youll-regret-that': [{ k: 'ward' }, { k: 'draw', n: 1 }],
    'repent': [{ k: 'draw', n: 1 }, { k: 'coin', n: 3 }],
    'eye-for-an-eye': [{ k: 'bank', n: 1 }, { k: 'draw', n: 1 }],
    'shrine': [{ k: 'reclaim' }],
    'phalanx': [{ k: 'sword' }, { k: 'coin', n: 2 }],
    'encampment': [{ k: 'ward' }, { k: 'coin', n: 2 }],
    'halberd-strike': [{ k: 'sword' }, { k: 'coin', n: 2 }],
    'portcullis': [{ k: 'sword' }, { k: 'draw', n: 1 }],
    'trebuchet': [{ k: 'per', of: 'ruined', n: 1, max: 4 }],
    'watchtower': [{ k: 'bank', n: 3 }],
    'seizure': [{ k: 'draw', n: 2 }],
    'rear-guard': [{ k: 'ward' }, { k: 'coin', n: 2 }],
    'revenge': [{ k: 'sword' }, { k: 'coin', n: 3 }],
    'tunnel': [{ k: 'sword' }, { k: 'draw', n: 1 }],
    'usurp': [{ k: 'reclaim' }],
    'artillery': [{ k: 'sword' }, { k: 'coin', n: 3 }],
    'front-lines': [{ k: 'per', of: 'board', suit: 'Sword', n: 1, max: 4 }],
    'standard-bearer': [{ k: 'ward' }, { k: 'draw', n: 1 }],
    'battlefield': [{ k: 'sword' }, { k: 'cheap', n: 3 }],
    'eureka': [{ k: 'draw', n: 2 }],
    'hilltop-relic': [{ k: 'bank', n: 3 }],
    'public-forum': [{ k: 'per', of: 'mine', suit: 'Tome', n: 1, max: 4 }],
    'reconstructed-map': [{ k: 'draw', n: 3 }],
    'watchmakers-shop': [{ k: 'draw', n: 2 }, { k: 'coin', n: 2 }],
    'death-ray': [{ k: 'sword' }, { k: 'draw', n: 1 }],
    'alchemy-lab': [{ k: 'per', of: 'suits', n: 1, max: 5 }],
    'errata': [{ k: 'meeple' }, { k: 'draw', n: 1 }],
    'university': [{ k: 'meeple' }, { k: 'draw', n: 1 }],
    'overwhelming-evidence': [{ k: 'bank', n: 2 }, { k: 'draw', n: 1 }],
    'deep-thought': [{ k: 'draw', n: 1 }, { k: 'coin', n: 3 }],
    'scrying-pool': [{ k: 'draw', n: 2 }],
    'post-office': [{ k: 'per', of: 'suits', n: 1, max: 4 }],
    'library': [{ k: 'draw', n: 2 }]
  };
  STARTER.forEach(function (d) { d.burn = BURNS[d.id] || null; });

  // The Pilgrim's Folio (Claudenspiel 1.0): twelve cards about the road to the city, two a suit. Finishing Act I of the
  // campaign opens it; then it is a New game option that shuffles these into the deck (they are never stored in the
  // card library). Its own vocabulary is the line: the unbroken run of cards through a card in its row or its column.
  var FOLIO = [
    c({ id: 'pilgrims-way', name: "Pilgrim's Way", suit: 'Sceptre', cost: 12, income: 3, copies: 2, sees: { area: 'line' }, score: { kind: 'longestLine', n: 1, max: 7 },
      text: '1◇ for each card in its longest line (the unbroken run of cards through it in its row or column, itself included; a Ruin breaks it), up to 7◇.',
      note: 'Carcassonne’s road, folded into one card. It rewards building long and straight, which pulls Kingdoms into each other’s paths.' }),
    c({ id: 'chapter-house', name: 'Chapter House', suit: 'Sceptre', cost: 12, income: 4, sees: { area: 'surround8', suit: 'Sceptre' }, score: { kind: 'perSurroundSuit', n: 2, suit: 'Sceptre' },
      text: '2◇ for each Sceptre card around it, corners included.', note: 'A Sceptre payoff that counts the diagonals, so the Archbishop can build in blocks.' }),
    c({ id: 'wayside-inn', name: 'Wayside Inn', suit: 'Goblet', cost: 9, income: 3, copies: 2, sees: { area: 'adjacent' }, score: { kind: 'perAdjacentOwner', n: 3 },
      text: '3◇ for each different player who owns a card next to it (you count too).', note: 'The only card that wants rivals beside it: built on a border, it scores more the busier the road.' }),
    c({ id: 'feast-day', name: 'Feast Day', suit: 'Goblet', type: 'Action', cost: 6, onPlay: [{ do: 'feast', max: 4 }],
      text: 'Everyone draws a card. Then you draw another and bank 1◇ for every two Goblet cards on the board (up to 4◇).', note: 'A gift to the table that pays its host most. Hedonists throw the best feasts.' }),
    c({ id: 'watchfire', name: 'Watchfire', suit: 'Sword', cost: 8, income: 3, copies: 2, sees: { area: 'surround8' }, score: { kind: 'perSurroundRuined', n: 3 },
      text: '3◇ for each Ruined card around it, corners included.', note: 'Light it among the wreckage. War finally leaves something worth having behind.' }),
    c({ id: 'levy', name: 'Levy', suit: 'Sword', type: 'Action', cost: 3, copies: 2, onPlay: [{ do: 'perGain', gain: 'ap', of: 'mine', suit: 'Sword', n: 2, max: 10 }],
      text: 'Gain 2● for each Sword card in your Kingdom (up to 10●).', note: 'Raise the tax, raise the army: one big turn for a Kingdom of Swords.' }),
    c({ id: 'ossuary-bell', name: 'Ossuary Bell', suit: 'Bone', cost: 8, income: 2, score: { kind: 'flat', n: 2 }, mods: { bell: 1 },
      text: '2◇. Whenever a card is buried anywhere, its owner banks 1◇.', note: 'From the gameplay wishlist. Every burial on the board, yours or a rival’s, rings it.' }),
    c({ id: 'vigil', name: 'Vigil', suit: 'Bone', type: 'Action', cost: 3, copies: 2, onPlay: [{ do: 'draw', n: 1 }, { do: 'buryFromHand', n: 1 }],
      text: 'Draw a card, then bury a card from your hand under your Foundation.', note: 'Filtering for anyone, a buried card for the Cryptkeeper.' }),
    c({ id: 'hedgerow', name: 'Hedgerow', suit: 'Leaf', cost: 4, income: 1, copies: 2, sees: { area: 'cross', suit: 'Leaf' }, score: { kind: 'lineSuit', n: 2, suit: 'Leaf', max: 8 },
      text: '2◇ for each other Leaf card in its row line and column line (up to 8◇).', note: 'The cheap road card: a green cross through the Gardener’s field.' }),
    c({ id: 'harvest-moon', name: 'Harvest Moon', suit: 'Leaf', type: 'Action', cost: 6, onPlay: [{ do: 'perGain', gain: 'vp', of: 'region', n: 1, per: 2, max: 5 }],
      text: 'Bank 1◇ for every two cards in your largest region (up to 5◇).', note: 'Banked ◇ can’t be Ruined: a way to cash a big field before the raiders come.' }),
    c({ id: 'cartographer', name: 'Cartographer', suit: 'Tome', cost: 9, income: 3, copies: 2, sees: { area: 'line' }, score: { kind: 'longestLineSuits', n: 2, max: 10, own: true },
      text: '2◇ for each different suit among the cards you own in its longest line (up to 10◇).', note: 'Your own road, mapped: lay a line of many suits. The Philosopher’s natural ally. (Counting rivals’ cards too made it the strongest card in the deck.)' }),
    c({ id: 'pilgrims-tale', name: "Pilgrim's Tale", suit: 'Tome', type: 'Action', cost: 3, copies: 2, onPlay: [{ do: 'perGain', gain: 'draw', of: 'mine', suit: 'Tome', base: 1, n: 1, max: 3 }],
      text: 'Draw a card, and one more for each Tome card in your Kingdom (up to 3 cards).', note: 'Cheap, and better the more you’ve read.' })
  ];
  var FOLIO_BURNS = {
    'pilgrims-way': [{ k: 'cheap', n: 4 }, { k: 'draw', n: 1 }], 'chapter-house': [{ k: 'per', of: 'board', suit: 'Sceptre', n: 1, max: 4 }],
    'wayside-inn': [{ k: 'coin', n: 4 }, { k: 'draw', n: 1 }], 'feast-day': [{ k: 'draw', n: 2 }],
    'watchfire': [{ k: 'per', of: 'ruined', n: 1, max: 4 }], 'levy': [{ k: 'sword' }, { k: 'coin', n: 2 }],
    'ossuary-bell': [{ k: 'bury' }, { k: 'bank', n: 1 }], 'vigil': [{ k: 'bury' }, { k: 'draw', n: 1 }],
    'hedgerow': [{ k: 'per', of: 'mine', suit: 'Leaf', n: 1, max: 3 }], 'harvest-moon': [{ k: 'bank', n: 2 }],
    'cartographer': [{ k: 'per', of: 'suits', n: 1, max: 4 }], 'pilgrims-tale': [{ k: 'draw', n: 2 }]
  };
  if (typeof process !== 'undefined' && process.env && process.env.FOLIO_DROP) FOLIO = FOLIO.filter(function (d) { return process.env.FOLIO_DROP.split(',').indexOf(d.id) < 0; });   // simulator: try the folio without some cards
  FOLIO.forEach(function (d) { d.folio = 'pilgrim'; d.burn = FOLIO_BURNS[d.id]; BURNS[d.id] = FOLIO_BURNS[d.id]; });
  // The deck's card definitions with the folio shuffled in (cards already in the library by the same id are kept as they are).
  function withFolio(lib) { var have = {}; lib.forEach(function (d) { have[d.id] = 1; }); return lib.concat(FOLIO.filter(function (d) { return !have[d.id]; })); }

  // The River Folio (Claudenspiel 1.0): twelve cards about the river towns, two a suit, opened by winning Act II. Its word is
  // *downstream*: the river runs north to south, and a card's downstream is the unbroken run of cards straight south of it
  // in its column (upstream, the run north). A Ruin breaks it, as it breaks a line. So a column is a river: Mill Races want
  // its head, Water Meadows its mouth, and a Fire Ship launched at the top burns its way down.
  var RIVER = [
    c({ id: 'mill-race', name: 'Mill Race', suit: 'Leaf', cost: 7, income: 2, copies: 2, sees: { area: 'downstream' }, score: { kind: 'downstream', n: 2, max: 8 },
      text: '2◇ for each card downstream of it (the unbroken run of cards straight south of it; a Ruin breaks it), up to 8◇.',
      note: 'Build it at the head of the river and let everyone else’s cards turn its wheel.' }),
    c({ id: 'water-meadow', name: 'Water Meadow', suit: 'Leaf', cost: 5, income: 1, copies: 2, sees: { area: 'upstream' }, score: { kind: 'upstream', n: 1, m: 1, suit: 'Leaf', max: 8 },
      text: '1◇ for each card upstream of it (the unbroken run straight north of it), and 1◇ more for each Leaf card among them, up to 8◇.',
      note: 'The mouth of the river, where everything upstream settles as silt. A Mill Race’s natural other end.' }),
    c({ id: 'tollhouse', name: 'Tollhouse', suit: 'Sceptre', cost: 10, income: 3, copies: 2, sees: { area: 'cross' }, score: { kind: 'lineRivals', n: 2, max: 8 },
      text: '2◇ for each card a rival owns in its row line and column line (up to 8◇).',
      note: 'The river’s law: every barge that passes pays. It wants to sit where rival Kingdoms run into yours.' }),
    c({ id: 'bridge-toll', name: 'Bridge Toll', suit: 'Sceptre', type: 'Action', cost: 4, onPlay: [{ do: 'perGain', gain: 'ap', of: 'border', n: 2, max: 10 }],
      text: 'Gain 2● for each card a rival owns next to your Kingdom (up to 10●).', note: 'Neighbours pay to cross. Cheap, and rich on a crowded border.' }),
    c({ id: 'showboat', name: 'Showboat', suit: 'Goblet', cost: 9, income: 4, sees: { area: 'column', suit: 'Goblet' }, score: { kind: 'columnSuit', n: 3, suit: 'Goblet', max: 9 },
      text: '3◇ for each other Goblet card upstream or downstream of it (its column line), up to 9◇.', note: 'Music drifts down the water; the Hedonist builds the party along the bank.' }),
    c({ id: 'regatta', name: 'Regatta', suit: 'Goblet', type: 'Action', cost: 5, copies: 2, onPlay: [{ do: 'gainAP', n: 3 }, { do: 'perGain', gain: 'draw', of: 'mine', suit: 'Goblet', n: 1, per: 2, max: 2 }],
      text: 'Gain 3●. Draw a card for every two Goblet cards in your Kingdom (up to 2).', note: 'A day on the water: a little money for anyone, a full hand for a court of Goblets.' }),
    c({ id: 'fire-ship', name: 'Fire Ship', suit: 'Sword', type: 'Action', cost: 6, copies: 2, onPlay: [{ do: 'ruin', area: 'downstream', oppOwned: true }],
      text: 'Play it on an empty space. Ruin a card a rival owns downstream of it (the unbroken run straight south of that space).',
      note: 'Set it alight upstream and let the current carry it. The longer a rival’s river, the further it reaches.' }),
    c({ id: 'ford-garrison', name: 'Ford Garrison', suit: 'Sword', cost: 8, income: 2, copies: 2, sees: { area: 'colAll' }, score: { kind: 'columnRuined', n: 3, max: 9 },
      text: '3◇ for each Ruined card anywhere in its column (gaps and Ruins don’t stop it), up to 9◇.',
      note: 'Hold the ford and the wrecks float past you. It pays for Ruins a Fire Ship leaves behind.' }),
    c({ id: 'boatmans-coin', name: 'Boatman’s Coin', suit: 'Bone', type: 'Action', cost: 2, copies: 2, onPlay: [{ do: 'buryFromHand', n: 1 }, { do: 'gainAP', n: 3 }],
      text: 'Bury a card from your hand under your Foundation, then gain 3●.', note: 'Pay the ferryman and he pays you back. A buried card for the Cryptkeeper, a little ● for everyone.' }),
    c({ id: 'silt-barrow', name: 'Silt Barrow', suit: 'Bone', cost: 7, income: 2, sees: { area: 'colAll' }, score: { kind: 'columnBuried', n: 1, max: 8 },
      text: '1◇ for each card buried under any card in its column (gaps don’t stop it), up to 8◇.', note: 'The river carries its dead down to one bank. Every burial in the column silts up here.' }),
    c({ id: 'water-clock', name: 'Water Clock', suit: 'Tome', cost: 9, income: 3, copies: 2, sees: { area: 'column' }, score: { kind: 'columnSuits', n: 2, max: 8 },
      text: '2◇ for each different suit in its column line (itself included, whoever owns the cards), up to 8◇.', note: 'It keeps time by what flows past. A Philosopher’s instrument that rivals help wind.' }),
    c({ id: 'the-ferry', name: 'The Ferry', suit: 'Tome', type: 'Action', cost: 4, onPlay: [{ do: 'draw', n: 1 }, { do: 'ferry' }],
      text: 'Draw a card. Then you may carry one of your cards (not your Foundation, nothing buried under it) to an empty space in its row or column next to another card.',
      note: 'The only way across the water: move a card to where it scores, or out of a rival’s reach.' })
  ];
  var RIVER_BURNS = {
    'mill-race': [{ k: 'bank', n: 1 }, { k: 'coin', n: 2 }], 'water-meadow': [{ k: 'per', of: 'mine', suit: 'Leaf', n: 1, max: 3 }],
    'tollhouse': [{ k: 'coin', n: 5 }, { k: 'draw', n: 1 }], 'bridge-toll': [{ k: 'cheap', n: 4 }],
    'showboat': [{ k: 'per', of: 'board', suit: 'Goblet', n: 1, max: 4 }], 'regatta': [{ k: 'draw', n: 2 }],
    'fire-ship': [{ k: 'sword' }, { k: 'coin', n: 2 }], 'ford-garrison': [{ k: 'per', of: 'ruined', n: 1, max: 4 }],
    'boatmans-coin': [{ k: 'bury' }, { k: 'coin', n: 1 }], 'silt-barrow': [{ k: 'bury' }, { k: 'bank', n: 1 }],
    'water-clock': [{ k: 'per', of: 'suits', n: 1, max: 4 }], 'the-ferry': [{ k: 'draw', n: 2 }]
  };
  if (typeof process !== 'undefined' && process.env && process.env.RIVER_DROP) RIVER = RIVER.filter(function (d) { return process.env.RIVER_DROP.split(',').indexOf(d.id) < 0; });
  RIVER.forEach(function (d) { d.folio = 'river'; d.burn = RIVER_BURNS[d.id]; BURNS[d.id] = RIVER_BURNS[d.id]; });
  function withRiver(lib) { var have = {}; lib.forEach(function (d) { have[d.id] = 1; }); return lib.concat(RIVER.filter(function (d) { return !have[d.id]; })); }
  // The City Folio (Claudenspiel 1.0): twenty-four cards from the city at dawn, four a suit, opened by winning Act III. Its word
  // is *Rent*: a rival who places a card next to a Rent card pays that much ● more, and the Rent card's owner banks 1◇
  // (each of its owners, for a guild card). Unclaimed and Ruined cards collect nothing. So the city makes spaces that
  // cost: the best square on the board may be the one beside a rival's Market Hall, and you will pay to stand there.
  var CITY = [
    c({ id: 'market-hall', name: 'Market Hall', suit: 'Goblet', cost: 8, income: 3, copies: 2, mods: { rent: 2 }, score: { kind: 'perAdjacentOwner', n: 3, max: 9 }, sees: { area: 'adjacent' },
      text: 'Rent 2. 3◇ for each different player who owns a card next to it (you count), up to 9◇.',
      note: 'Everyone comes to market, and everyone pays for a stall. It wants a crowd, not a court.' }),
    c({ id: 'tavern-row', name: 'Tavern Row', suit: 'Goblet', type: 'Action', cost: 3, copies: 2, onPlay: [{ do: 'perGain', gain: 'ap', of: 'rentBoard', base: 2, n: 2, max: 10 }],
      text: 'Gain 2●, and 2● more for each claimed Rent card on the board, whoever owns it (up to 10●).',
      note: 'The rents are paid in the taverns. The more landlords in town, the deeper the purses.' }),
    c({ id: 'guildhall', name: 'Guildhall', suit: 'Sceptre', cost: 9, income: 2, copies: 2, mods: { rent: 2, multiClaim: true }, score: { kind: 'flat', n: 5 },
      text: 'Rent 2. Any number of players may claim it, even when it is claimed; each claimant owns it and scores its 5◇. Members pay it no Rent.',
      note: 'Join the guild or pay its dues. Every member collects when an outsider builds beside the hall.' }),
    c({ id: 'counting-house', name: 'Counting House', suit: 'Sceptre', cost: 11, income: 3, mods: { rent: 3 }, score: { kind: 'perSurroundOpp', n: 2, max: 8 }, sees: { area: 'surround8' },
      text: 'Rent 3. 2◇ for each rival card around it, corners included (up to 8◇).',
      note: 'The bank sits where the money is: among other people’s houses, charging them for the view.' }),
    c({ id: 'city-wall', name: 'City Wall', suit: 'Sword', cost: 7, income: 1, copies: 2, place: ['E', 'W'], mods: { wall: true }, score: { kind: 'flat', n: 3 },
      text: 'Place it only east or west of a card. Your cards next to it are warded: they can’t be Ruined, contested or Cursed.',
      note: 'The city’s first gift is safety. A wall runs sideways, so plan the row you want behind it.' }),
    c({ id: 'bailiff', name: 'The Bailiff', suit: 'Sword', type: 'Action', cost: 5, copies: 2, onPlay: [{ do: 'ruin', area: 'rentNeighbours', oppOwned: true }],
      text: 'Ruin a card a rival owns next to a Rent card you own.',
      note: 'The rent is overdue. The bailiff only calls on your own tenants, so first be a landlord.' }),
    c({ id: 'paupers-field', name: 'Paupers’ Field', suit: 'Bone', cost: 4, income: 1, copies: 2, mods: { rent: 1 }, score: { kind: 'perBuriedInKingdom', n: 1, max: 6 },
      text: 'Rent 1. 1◇ for each card buried in your Kingdom (up to 6◇).',
      note: 'Cheap ground outside the walls. The city pays a little to bury its dead next to yours.' }),
    c({ id: 'debtors-prison', name: 'Debtors’ Prison', suit: 'Bone', cost: 6, income: 3, mods: { rent: 2 }, score: { kind: 'perSurroundRuined', n: 3, max: 9 }, sees: { area: 'surround8' },
      text: 'Rent 2. 3◇ for each Ruined card around it, corners included (up to 9◇).',
      note: 'Where the ruined end up. It profits from every wreck nearby and charges the living to visit.' }),
    c({ id: 'physic-garden', name: 'Physic Garden', suit: 'Leaf', cost: 6, income: 2, copies: 2, mods: { rent: 1 }, score: { kind: 'perAdjacentSuit', n: 2, suit: 'Leaf', max: 8 }, sees: { area: 'adjacent', suit: 'Leaf' },
      text: 'Rent 1. 2◇ for each Leaf card next to it (up to 8◇).',
      note: 'A walled garden of herbs. The Gardener’s rent is small, but the beds beside it bloom.' }),
    c({ id: 'allotments', name: 'Allotments', suit: 'Leaf', cost: 3, income: 1, mods: { multiClaim: true }, score: { kind: 'flat', n: 3 },
      text: 'Any number of players may claim it, even when it is claimed; each claimant owns it and scores its 3◇.',
      note: 'A shared plot at the edge of town: cheap, small, and everyone’s. A meeple’s worth of common ground.' }),
    c({ id: 'bell-tower', name: 'Bell Tower', suit: 'Tome', cost: 9, income: 2, copies: 2, sees: { area: 'board' }, score: { kind: 'perBoardCards', n: 1, per: 4, max: 9 },
      text: '1◇ for every four cards on the board, whoever owns them (up to 9◇).',
      note: 'It sees the whole city and rings for all of it. Slow early, and the last card on the board pays.' }),
    c({ id: 'notary', name: 'The Notary', suit: 'Tome', type: 'Action', cost: 3, onPlay: [{ do: 'perGain', gain: 'draw', of: 'rentMine', base: 1, n: 1, max: 3 }],
      text: 'Draw a card, and one more for each Rent card you own (up to 3 cards).',
      note: 'Every lease needs a clerk. A landlord’s paperwork turns into a full hand.' }),
    // The tenants (added 30 November 2026). Rent zoned more than it taxed: bots paid it 0.3–0.8 times a game and built
    // elsewhere. A Tenant card scores for standing beside a rival's Rent card, so the square that costs most is the one
    // worth most. Tenant N: N◇ for every ● of Rent its rival neighbours charge (up to 10◇). A flat N◇ per landlord was
    // tried first and failed: a Market Hall gains 3◇ + 1◇ from a new neighbour, so the lease only broke even.
    c({ id: 'pie-stall', name: 'Pie Stall', suit: 'Goblet', cost: 3, income: 2, copies: 2, mods: { tenant: 2 }, score: { kind: 'flat', n: 1 }, sees: { area: 'adjacent' },
      text: 'Tenant 2: 2◇ per ● of rivals’ Rent next to it (up to 10◇). Placed beside a rival’s Rent card, it claims itself. 1◇.',
      note: 'Set up where the crowd already is. The rent is steep and the pies sell anyway.' }),
    c({ id: 'journeymens-lodge', name: 'Journeymen’s Lodge', suit: 'Sceptre', cost: 7, income: 2, mods: { tenant: 2 }, score: { kind: 'flat', n: 3 }, sees: { area: 'adjacent' },
      text: 'Tenant 2: 2◇ per ● of rivals’ Rent next to it (up to 10◇). Placed beside a rival’s Rent card, it claims itself. 3◇.',
      note: 'Rooms for the men who build the guildhalls. Lodge them by the hall and they work for both of you.' }),
    c({ id: 'billet', name: 'Garrison Billet', suit: 'Sword', cost: 5, income: 2, copies: 2, mods: { tenant: 1, billet: true }, score: { kind: 'flat', n: 2 }, sees: { area: 'adjacent' },
      text: 'Tenant 1: 1◇ per ● of rivals’ Rent next to it. Placed beside a rival’s Rent card, it claims itself. While it stands next to a rival’s Rent card it is warded: it can’t be Ruined, contested or Cursed. 2◇.',
      note: 'Soldiers quartered on a landlord. The Bailiff knocks, and the billet does not open.' }),
    c({ id: 'almshouse', name: 'Almshouse', suit: 'Bone', cost: 4, income: 1, mods: { tenant: 1 }, score: { kind: 'perBuriedInKingdom', n: 1, max: 4 }, sees: { area: 'adjacent' },
      text: 'Tenant 1: 1◇ per ● of rivals’ Rent next to it. Placed beside a rival’s Rent card, it claims itself. 1◇ for each card buried in your Kingdom (up to 4◇).',
      note: 'Charity at the rich man’s door. The Cryptkeeper keeps the parish dead and the landlord’s rent.' }),
    c({ id: 'window-box', name: 'Window Box', suit: 'Leaf', cost: 2, income: 1, copies: 2, mods: { tenant: 1 }, score: { kind: 'perAdjacentSuit', n: 1, suit: 'Leaf', max: 3 }, sees: { area: 'adjacent', suit: 'Leaf' },
      text: 'Tenant 1: 1◇ per ● of rivals’ Rent next to it. Placed beside a rival’s Rent card, it claims itself. 1◇ for each Leaf card next to it (up to 3◇).',
      note: 'Flowers on a rented sill. Beside a Physic Garden it pays you twice and the garden once.' }),
    c({ id: 'scriveners-lodging', name: 'Scriveners’ Lodging', suit: 'Tome', cost: 4, income: 1, mods: { tenant: 1 }, score: { kind: 'flat', n: 2 }, sees: { area: 'adjacent' },
      onPlay: [{ do: 'perGain', gain: 'draw', of: 'rentHere', n: 1, max: 2 }],
      text: 'Tenant 1: 1◇ per ● of rivals’ Rent next to it. Placed beside a rival’s Rent card, it claims itself. When placed, draw a card for each rival’s Rent card next to it (up to 2). 2◇.',
      note: 'Clerks rent the attic over the counting house and copy out its leases by candlelight.' }),
    // The charters (added 1 December 2026). A rival's claimed Rent card stood beside the square in only about a quarter of
    // turns, so tenants had little to lease and Rent was rare. Charter N: a card you own gains Rent N (Rent never exceeds 4).
    // Any card can become a landlord, cheaply, and the city fills with Rent for the tenants to find.
    c({ id: 'fair-charter', name: 'Fair Charter', suit: 'Goblet', type: 'Action', cost: 3, copies: 2, onPlay: [{ do: 'charter', n: 1 }, { do: 'gainAP', n: 2 }],
      text: 'Charter 1: a card you own gains Rent 1. Gain 2●.',
      note: 'The king grants a fair on your green. Every stallholder pays, and the first day’s takings are yours.' }),
    c({ id: 'letters-patent', name: 'Letters Patent', suit: 'Sceptre', type: 'Action', cost: 5, onPlay: [{ do: 'charter', n: 1, bonusSuit: 'Sceptre' }, { do: 'draw', n: 1 }],
      text: 'Charter 1 a card you own, or Charter 2 if it is a Sceptre card. Draw a card.',
      note: 'Sealed in green wax and read aloud on the steps. The crown’s own houses charge the crown’s own rates.' }),
    c({ id: 'watch-house', name: 'Watch House', suit: 'Sword', cost: 5, income: 1, copies: 2, score: { kind: 'flat', n: 2 }, sees: { area: 'adjacent' },
      onPlay: [{ do: 'charter', n: 1, area: 'adjacent' }],
      text: 'When placed, Charter 1 a card you own next to it. 2◇.',
      note: 'A lantern and two halberds at the corner. Whoever builds on the street pays for the watch.' }),
    c({ id: 'sextons-fee', name: 'Sexton’s Fee', suit: 'Bone', type: 'Action', cost: 3, onPlay: [{ do: 'charter', perBuried: true, max: 3 }],
      text: 'Charter a card you own: Rent 1 for each card buried under it (at least 1, up to 3).',
      note: 'The dead lie under the floor, and the living pay to stand on it. The deeper the vault, the dearer the pew.' }),
    c({ id: 'common-rights', name: 'Common Rights', suit: 'Leaf', type: 'Action', cost: 2, copies: 2, onPlay: [{ do: 'charter', n: 1, suit: 'Leaf' }, { do: 'draw', n: 1 }],
      text: 'Charter 1 a Leaf card you own. Draw a card.',
      note: 'Grazing on the common is free to the parish and a penny to everyone else.' }),
    c({ id: 'assessors-office', name: 'Assessor’s Office', suit: 'Tome', cost: 6, income: 1, score: { kind: 'perRentOwned', n: 1, max: 5 },
      onPlay: [{ do: 'charter', n: 1 }],
      text: 'When placed, Charter 1 a card you own. 1◇ for each Rent card you own (up to 5◇).',
      note: 'Every house in the city is written down here, and what it owes. The assessor’s own house owes nothing.' })
  ];
  var CITY_BURNS = {
    'market-hall': [{ k: 'coin', n: 4 }], 'tavern-row': [{ k: 'coin', n: 3 }],
    'guildhall': [{ k: 'bank', n: 1 }, { k: 'reclaim' }], 'counting-house': [{ k: 'coin', n: 5 }, { k: 'bank', n: 1 }],
    'city-wall': [{ k: 'ward' }], 'bailiff': [{ k: 'sword' }],
    'paupers-field': [{ k: 'bury' }], 'debtors-prison': [{ k: 'per', of: 'ruined', n: 1, max: 3 }],
    'physic-garden': [{ k: 'per', of: 'mine', suit: 'Leaf', n: 1, max: 3 }], 'allotments': [{ k: 'meeple' }],
    'bell-tower': [{ k: 'draw', n: 2 }], 'notary': [{ k: 'draw', n: 2 }],
    'pie-stall': [{ k: 'coin', n: 2 }], 'journeymens-lodge': [{ k: 'cheap', n: 3 }, { k: 'coin', n: 1 }],
    'billet': [{ k: 'ward' }], 'almshouse': [{ k: 'bury' }],
    'window-box': [{ k: 'coin', n: 2 }], 'scriveners-lodging': [{ k: 'draw', n: 1 }],
    'fair-charter': [{ k: 'coin', n: 2 }], 'letters-patent': [{ k: 'bank', n: 1 }],
    'watch-house': [{ k: 'ward' }], 'sextons-fee': [{ k: 'bury' }],
    'common-rights': [{ k: 'draw', n: 1 }], 'assessors-office': [{ k: 'draw', n: 2 }]
  };
  if (typeof process !== 'undefined' && process.env && process.env.CITY_DROP) CITY = CITY.filter(function (d) { return process.env.CITY_DROP.split(',').indexOf(d.id) < 0; });
  CITY.forEach(function (d) { d.folio = 'city'; d.burn = CITY_BURNS[d.id]; BURNS[d.id] = CITY_BURNS[d.id]; });
  function withCity(lib) { var have = {}; lib.forEach(function (d) { have[d.id] = 1; }); return lib.concat(CITY.filter(function (d) { return !have[d.id]; })); }
  // A deck with any of the folios: which = { folio: bool, river: bool }.
  function withFolios(lib, which) { which = which || {}; var out = lib; if (which.folio) out = withFolio(out); if (which.river) out = withRiver(out); if (which.city) out = withCity(out); return out; }

  return { SUITS: SUITS, TYPES: TYPES, ALL4: ALL4, STARTER: STARTER, BURNS: BURNS, FOLIO: FOLIO, withFolio: withFolio, RIVER: RIVER, withRiver: withRiver, CITY: CITY, withCity: withCity, withFolios: withFolios, make: c };
})();
if (typeof module !== 'undefined') module.exports = KData;
