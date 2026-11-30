# Tidebound Clash

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/JACKETAGENT-ID/fight29-nurz-v3/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/JACKETAGENT-ID/fight29-nurz-v3/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

A two-player fighting game for the [best-two-player-fighting-game-20261129-1200](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200) bounty on make.fun. A full rebuild of the nurz v1/v2 entries: new fighters, new arenas, a new stage mechanic.

Four harbour-folk duel on the docks: **Marin the Tidecaller** (long trident), **Kip the Spark Runner** (fastest fists), **Fern the Bloom Witch** (vine whip and seed shots), and **Grit the Dockmaster** (ship-anchor slams, most health). Two arenas — **Harbour Docks** at dusk and **Lantern Market** in the rain — and every 20 seconds the **Harbour Bell** rings and a tide wave shoves both fighters across the stage.

## How to play

Open `game/index.html` from any static server (for example `npx serve game` or `python3 -m http.server` inside `game/`), then play in desktop Chrome. No network, no build step — every script and sound is a file under `game/` or synthesized live.

| | Player 1 | Player 2 |
|---|---|---|
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Block | S (hold) | ↓ (hold) |
| Light | F | , |
| Heavy | G | . |
| Special | H | / |
| Super (50% tide meter) | J | ; |
| Low sweep | S + G | ↓ + . |

## What's in the game

- **Four original fighters**, each with five moves (light / heavy / low sweep / special / super) with distinct reach, startup and recovery.
- **Two arenas** with their own look and mood, plus the Harbour Bell tide-wave hazard.
- **Combat with depth**: blocking (chip damage only), hitstop, hit sparks, screen shake, KO slow-motion, combo counter, tide meter that feeds a super.
- **Three modes**: VS CPU (reads positions, never your inputs), 2 players on one keyboard, and Training (a dummy that resets itself, with damage readout).
- **Best of 3 rounds**, 60-second timer, round pips, KO and winner screens, rematch with ENTER.
- **Structure**: `src/fighters.js` (roster + arenas), `src/engine.js` (combat simulation), `src/render.js` (all drawing), `src/input.js` (keyboard), `src/audio.js` (synth SFX), `src/shots.js` (screenshot poses), `src/main.js` (boot + state machine).
