[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/gdd-sys/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/gdd-sys/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

# The Keeper's Last Watch — a one-room escape

Storm outside, the great lamp dark, and the lamp-stair door locked from
the other side. You are shut in the lighthouse keeper's study: one room,
shown whole in a single frame — arched storm window with the beam
sweeping past, a wall clock stopped at 7:24, a tide chart of harbour
marks, a desk with a brass-locked drawer, a harbour safe with a keypad,
and the oxblood door with three symbol dials and an empty crank socket.
Everything you need is in plain sight; the room just has to be read in
the right order. Escape before dawn, then climb to a lamp that needs you.

## The chain

Three locks, each answering the last:

1. **The desk drawer** — the rug's near corner is turned up, with a brass
   glint beneath it. The key opens the drawer: storm matches and a torn
   log page in keeper E. Marlow's hand.
2. **The harbour safe** — the log page says its four digits are "the hour
   the light died, whatever the clock says when it stops." The clock
   stopped at 7:24, so the keypad wants `0724`. Inside, on a folded
   cloth: a heavy iron crank.
3. **The lamp-stair door** — first the matches light the oil lamp, and by
   lamplight the tide chart can finally be read: three harbour marks in
   order, *gull over wave, and anchor last*. Fit the crank, set the dials
   to the chart's order, and turn. Force it with the wrong marks and the
   mechanism grinds and locks hard.

## Feel and polish

- Hover any object for its name tag; clicks land at once — pickups chime,
  the drawer lock turns sweetly, the safe bolts draw back with a deep
  clunk, dials tick, the crank ratchets and grinds. All sound is
  synthesised live with WebAudio (storm and rain ambience included, M to
  mute); there are no assets and no network requests.
- A message line narrates every examination, the objective bar always
  names the current link in the chain, and the inventory bar shows what
  you have found beside the three locks and their state.
- The hint button stays locked until the room has genuinely stalled you
  (40 seconds without progress), and each hint re-arms the stall — help
  is earned, never spammed. The dawn ending reports your time, hints
  used and clicks.

## Controls

| Input | Does |
| --- | --- |
| Mouse | Examine objects, open close-ups, turn dials, press the keypad |
| 0–9 / Enter / Backspace | Type, submit and clear the safe code |
| 1–3 | Turn the door dials |
| H | Hint (once the room has stalled you) |
| Esc | Step back from a close-up |
| M / R | Mute / play again after escaping |

## Run it

Static files, no build step, no network requests:

```sh
node serve.ts          # then open http://localhost:8080
```

or serve `game/` with any static file server and open `index.html`.
`node tools/test-chain.mjs` plays the whole lock chain against the pure
state module and asserts every refusal, link and the win.

`node main.ts` (with `MAKEFUN_OUTPUT_DIR` set outside the grader) copies
`game/` and `screenshots/` to the output directory and writes
`dossier.json` for the make.fun hand-in. Source layout, one job per file:
`game/src/state.js` (the chained locks and every action, pure and
testable), `room.js` (the study in one frame), `closeups.js` (keypad,
dials, log page, chart), `hud.js` (objective, message, inventory, locks,
ending), `input.js` (mouse and keyboard), `audio.js` (synthesised sound),
`items.js` and `symbols.js` (item icons and harbour-mark glyphs),
`main.js` (boot, frame loop, screenshot states).

## License

MIT — see [LICENSE](LICENSE).
