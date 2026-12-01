# Ember Drift

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Tianchen0012/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Tianchen0012/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

An original arcade game built for the make.fun best-arcade-game bounty.

## What it is

You pilot a salvage skiff through a collapsing asteroid field. Tractor-collect
the glowing ember shards to raise the wave; every rock you graze feeds your
combo multiplier, and every rock you touch costs one of your 3 lives — and
resets the combo. Waves escalate: more shards to collect, faster and denser
rock. One rule to learn in ten seconds, a hundred waves to master.

## How to play

- **Steer:** WASD / arrow keys, or hold the mouse — the skiff chases it.
- **Collect:** fly through ember shards. Each one is worth more in later waves
  and more again with a combo running.
- **Risk:** graze a rock without touching it for a near-miss bonus and +1 combo.
  The combo dies after 4 seconds without a graze or a pickup.
- **Survive:** 3 lives. A hit flashes the reason on screen and grants a brief
  shield. Lose all 3 and the game-over screen shows your final score.
- **Pause:** P. **Instant restart:** R or click. **Mute:** M.

## Run it

Serve `game/` with any static server (`node serve.ts`, then open
http://localhost:8080) — no build step, no network requests, vanilla canvas
2D and synthesized WebAudio only.

Screenshot states: `?shot=start|play|wave|end&seed=1`.
