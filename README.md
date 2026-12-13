# Lantern Tide — the night angler’s ledger

[![make.fun competition](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Kiowayyy2109/makefun-best-fishing-game-20261213/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Kiowayyy2109/makefun-best-fishing-game-20261213/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

Entry for the make.fun bounty [Make the best fishing game](https://make.fun/bounty/best-fishing-game-20261213-1200).
Join make.fun with referral code `8b9bbsfs`: https://make.fun/r/8b9bbsfs

One lantern-lit lake in cross-section — pier and sky above the waterline,
the whole underwater world below it. You fish a day from 06:00 to 22:00
across three spots (**Lantern Pier**, **Reed Marsh**, **Deep Moonpool**),
chasing twelve species from the thumb-sized Ember Minnow to the
five-star **Lantern Leviathan**, which only rises on rainy nights in the
deep. Every catch is weighed, priced and entered in the angler’s journal;
the day’s coins buy bait and tackle for tomorrow.

## How to play

- **Hold Space / mouse** — charge the cast; release in the gold band to
  reach the deep, where the big shadows live (shallows / reed edge / deep
  each hold different fish)
- **Watch the bobber** — nibbles ripple first, then it dips: **strike**
  fast for a perfect hook-set and combo bonus
- **The fight** — hold to reel while the fish rests, release while it
  runs or surges, and lean **A/D** against its darts; pin the tension
  needle in the red and the line snaps, leave it slack and the hook
  shakes free. Tension, distance and fish stamina are all on the HUD.
- **1 / 2 / 3** — change spot · **Q / E** — choose bait (Garden Worm,
  Glow Grub, Silver Lure, Moon Moth — each lures different fish)
- **J** — journal & day ledger (species found, best weights, recent
  catches, coins earned/spent) · **B** — tackle shop (bait packs plus
  rod / reel / line upgrades, three levels each)
- **M** mute · **P** pause · touch works too

The clock paints dawn, noon, dusk and night over the lake; weather turns
through clear, breeze, rain and fog, and both change what bites — some
species only feed at dawn, some only after dark. Sound is synthesized
with WebAudio (cast whoosh, plip, bite ding, reel clicks, catch
arpeggio, the snap of a parted line); every visual is canvas-drawn.

## Run it

Static files, no build step, no network requests, zero dependencies:

```sh
node serve.ts          # then open http://localhost:8080
```

or serve `game/` with any static HTTP server and open `game/index.html`
in desktop Chrome. Screenshot stages are deterministic:
`game/index.html?shot=fight&seed=7` (also `cast`, `catch`, `journal`,
`shop`).

## Layout

- `game/index.html` — the page (1280×720 canvas)
- `game/src/config.js` — spots, species, baits, tackle, weather tables
- `game/src/random.js` — seeded RNG (reproducible lakes)
- `game/src/world.js` — rules: casting, bites, the fight, shop, journal
  (headless-testable, no canvas)
- `game/src/render.js` — the cross-section lake, fish, HUD, panels
- `game/src/input.js` — keyboard + mouse + touch
- `game/src/audio.js` — synthesized lake sounds
- `game/src/shots.js` — deterministic screenshot staging
- `game/src/main.js` — wiring and the fixed-step loop
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the
  output directory and writes `dossier.json` with the kit’s
  `buildDossier`
- `screenshots/` — four renders of the game itself

MIT licensed. Original idea, art, sound and names.
