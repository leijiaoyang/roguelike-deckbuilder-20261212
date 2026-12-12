# roguelike-deckbuilder-20261212

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/leijiaoyang/roguelike-deckbuilder-20261212/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/leijiaoyang/roguelike-deckbuilder-20261212/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Emberbound Atlas** — a complete roguelike deckbuilder in the browser. You are the last cartographer of the Gloaming: chart a branching 15-floor atlas of battles, elites, rest sites, shops, mystery rooms and treasure, draft a deck from 38 original cards, gather relics and tonics, and erase the Hollow Cartographer on the final page. Turn-based card combat with Energy, a hand, draw/discard/exhaust piles, Block, Vulnerable/Weak/Burn/Strength/Dexterity, Powers, and enemy intents shown before every hit. Vanilla JavaScript on canvas, code-drawn art, WebAudio-synthesised sound, seeded runs (`?seed=N`), keyboard + mouse, fully offline.

## Run it

```sh
node serve.ts
# then open http://127.0.0.1:8124/ in a desktop browser
```

Or serve `game/` with any static HTTP server and open `game/index.html`. No build step, no network requests, no libraries.

## How to play

- **Map:** glowing rooms are reachable. Battles earn gold and a choice of 1 of 3 cards; elites grant relics; rest sites heal or upgrade a card; shops sell cards, relics, tonics and card removal; mystery rooms are choices with teeth.
- **Combat:** 3 Energy per turn, draw 5 cards. Click a card, then click an enemy to target it (self/ALL cards play at once). The badge above each enemy is its intent — exactly what it will do when you end your turn.
- **Statuses:** Vulnerable +50% damage taken, Weak −25% damage dealt, Burn ticks each enemy turn, Strength/Dexterity boost attacks and Block, Block absorbs damage and resets each turn.
- **Keys:** 1–9 select a card, Space ends the turn, D views the deck, H help, M mute, Esc cancels.

## Layout

- `game/` — the game itself (`index.html` + `src/` modules: `engine`, `render`, `screens`, `cards`, `enemies`, `mapgen`, `events`, `art`, `ui`, `input`, `audio`, `shots`, `random`, `config`)
- `main.ts` — hand-in program: copies `game/` and `screenshots/` out and writes `dossier.json` via `vendor/makefun-game.ts`
- `serve.ts` — tiny local static server for playtesting
- `screenshots/` — 4 screenshots of the game (combat cover, atlas map, reward draft, boss)
- `shots.json` — the `?shot=` presets used to stage those screenshots

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
