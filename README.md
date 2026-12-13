# KALEIDOTIDE — Deck of the Glass Leviathan

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/xantuyz/best-roguelike-deckbuilder-game-02/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/xantuyz/best-roguelike-deckbuilder-game-02/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder in the browser: **3 heroes, 72 cards (144
upgraded forms) in three suits, 36 relics, 33 foes (6 elites, 3 bosses),
18 events, 8 potions**, and an 18-floor branching map in 3 acts that ends
at the Glass Leviathan.

## How it plays

- Pick Nara the Tidecaller, Bram the Kilnwright or Sef the Prism Thief.
- Climb the map: fights, elites, rests, shops, events, treasure, bosses.
- Combat: draw 5, spend Energy, click a card then a foe. Enemy intents
  show exact numbers (⚔ 12, ⚔ 6×2, 🛡 16, ▲ +3 STR, ✦ WEAK 2).
- **Chain** is the signature mechanic: every card played raises Chain;
  at Chain 3 attacks deal +2, at Chain 5 +3 — sequence cheap cards
  before the finisher. Scorch, Vulnerable, Weak, Thorns, Plated and
  Regen combine across suits.
- Win fights to draft 1 of 3 cards, buy relics, remove cards, upgrade
  at rests. Die and the reef resets with a new seed; kill the Leviathan
  on floor 18 to complete the run.

Keyboard: 1–9 play cards, E end turn, D deck, M mute. Mouse works for
everything. Sound is synthesised with Web Audio; all art is procedural
SVG drawn in code. No network requests, no libraries, no build step.

## Run it

```sh
node serve.ts          # http://localhost:8080
```

Hand-in (writes `out/` with game, screenshots and dossier):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/src/cards.js` — the 72-card pool, heroes, reward drafting
- `game/src/foes.js` — 33 foes with intent cycles, 36 relics, 18 events
- `game/src/engine.js` — combat and run rules, DOM-free
- `game/src/mapgen.js` — the 18-floor branching map
- `game/src/art.js` — procedural SVG foes, heroes and card art
- `game/src/render.js` — every screen as HTML
- `game/src/main.js` — input, screen flow, screenshot staging
- `game/src/audio.js` — synthesised SFX and ambient music
- `main.ts` — copies `game/` + `screenshots/` out and builds the dossier

MIT licensed. Original names, art, sounds and mechanics.
