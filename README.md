# DEAD LETTER OFFICE

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/xuqian193/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/xuqian193/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

A spot-the-difference game for the make.fun bounty
[best-spot-the-difference-game-20261216-0400](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).
Two daylight sorting walls in a dead letter office; one of them is lying.

**Rescued letters pay postage into the till.** Every difference you find pays
postage — quiet lies carry fat stamps and pay more than loud ones, so the order
you hunt in is a decision. Hints are bought out of the till (500¢). A wrong stamp
drops a RETURN TO SENDER parcel over the wall where you clicked, on both
pictures, hiding what is behind it, and the till pays 750¢ back out. Five buried
parcels seal the sack. Beat the last-post timer, build streaks, and read the
sorting log as it fills with what each lie actually was.

## The campaign

- **36 sacks**, each its own named delivery with its own palette and counter sign
- **396 differences** in **15 kinds of lie**: gone, colour, stamp, count, stack,
  turned, label, plate, date, clock, arrow, ink, weight, tail, swapped
- Difficulty rises to the last sack: 7 → 15 differences, less time per lie,
  fewer hints, new kinds unlocked along the way, lookalike neighbours
- **3 modes**: STORY (36 sacks), REMIX (same wall, new lies), RUSH (90-second chains)
- **108 stars**, grades, a sack atlas with real per-kind totals

## Controls

- Mouse: click a difference on either picture; hold right mouse for the loupe
- Keyboard: arrows + Enter to mark, H hint, L loupe, P pause, M mute, A atlas
- Static files only: open `game/index.html` in a desktop browser, no network

## Run it

```sh
node serve.ts        # then open http://localhost:8080
node main.ts         # hand-in: copies game/ + screenshots/ to /output, writes dossier.json
node --test tests/game.test.mjs
```

Built for make.fun. MIT licensed; all art is drawn in code, all sound synthesised.
