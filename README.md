# makefun-best-spot-the-difference-game-20261215-0400

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Ldz177/makefun-best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Ldz177/makefun-best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# 👁 Twinlight Atelier — 120 Spot-the-Difference Puzzles

Two near-identical hand-drawn vector pictures side by side. Click either picture to
ring a difference on **both** panels, watch the big red **REMAINING** counter fall,
and clear the board before your streak dies.

- **120 campaign puzzles** — 8 procedural worlds × 15 levels (Harbour at Dusk, Night
  Market, Observatory Hill, Botanical Garden, Alpine Station, Bakery Street, Coral
  Aquarium, Lantern Festival), 5→12 differences per board, 360 stars to bank.
- **10 difference types** — vanished object, extra object, colour swap, moved,
  resized, flipped, pattern change, count change, sign-text change, light on/off.
- **5 modes** — Campaign, Daily Twin (one seeded board a day), Zen (no timer),
  Blitz 90 (chain boards, +6s per find), Endless procedural.
- **Systems** — streak/combo scoring, accuracy, mistake time-penalties, quadrant
  hints (3 per board), 2× magnifier lens, keyboard reticle play, 10 achievements,
  album + world map, pause, win stars, synthesised WebAudio chimes, localStorage saves.
- **34 vector entity kinds**, 70–110 entities per scene, every board reproducible
  from its seed; zero assets, zero network, fully offline.

## Play

```sh
node serve.ts          # then open http://localhost:8080
```

Mouse: click either picture. Keyboard: arrows move the reticle, Tab swaps picture,
Enter/Space marks, H hint, Z lens, P pause, M mute, N next puzzle.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Copies `game/` and `screenshots/` to the output directory and writes `dossier.json`.
Screenshots are staged deterministically with `?shot=1` … `?shot=4` (see `shots.json`).
