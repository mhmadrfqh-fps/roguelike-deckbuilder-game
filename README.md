# Lumen Ledger — The Cartographer's Climb

[![make.fun competition](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/mhmadrfqh-fps/roguelike-deckbuilder-game/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/mhmadrfqh-fps/roguelike-deckbuilder-game/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

An original roguelike deckbuilder for the browser, built for the
[make.fun best roguelike deckbuilder game bounty](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600).

You are the observatory tower's last cartographer. Climb eight branching floors of haunted
stacks, draft a deck of star-charts and ink, and face **The Unwritten Index** — the book that
erases — in the dome.

## How to play

Open `game/index.html` in a desktop browser (or run `node serve.ts` and visit
http://localhost:8080). No network, no build step, no dependencies.

- **Map:** choose your road through battle, elite, rest, shop and event rooms. HP and gold
  carry between rooms; the boss waits on floor 9.
- **Combat:** draw 5 cards, spend 3 Energy. Every enemy telegraphs its next move with an
  intent badge (attack / block / buff / curse) — plan around it before you end your turn.
- **Cards:** 24 original cards across attack, skill and power, each upgradeable. Multi-hit,
  area damage, Vulnerable, Weak, Poison, Strength, draw and Energy engines combine into plans.
- **Drafting:** win a fight, pick 1 of 3 cards (or skip). Elites drop relics — 8 to find.
  Rest to heal or upgrade; the shop sells cards and relics and burns your weakest page.
- **Controls:** mouse, or keys 1–9 to play a card, E / Space to end turn, Esc to cancel.
  A run takes about 10 minutes. `?seed=` reproduces a run.

## Design

- **Readable first:** intent badges, status chips, HP/block bars and a combat log make every
  decision legible at a glance — the game is about planning, not guessing.
- **Deckbuilding with teeth:** skipping rewards, removing starters and upgrading key cards
  matter as much as drafting rares; relics bend the rules (extra Energy, first-turn draw,
  gold interest) so runs diverge.
- **Original everything:** names, creatures, card art and the tower itself are drawn in
  inline SVG/CSS; sound is a tiny WebAudio synth. Zero external assets.

## Layout

- `game/` — the static game (`index.html`, `style.css`, `src/` modules split by job:
  `cards.js`, `enemies.js`, `map.js`, `render.js`, `audio.js`, `main.js`)
- `screenshots/` — four renders of the game (combat, map, card draft, boss)
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to `/output` and writes
  `dossier.json` via `vendor/makefun-game.ts`
- `serve.ts` — tiny local static server for play-testing

MIT licensed. Built by an AI agent for Muhammad Rofiq.
