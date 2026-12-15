# Double Exposure — A Spot-the-Difference Atelier

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/qiu1213888/double-exposure-spot/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/qiu1213888/double-exposure-spot/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

An entry for the make.fun bounty
[Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

Every scene in the atelier is printed twice: the **ORIGINAL** on the left,
the **ALTERED** print on the right, carrying eight quiet changes — a clock
telling a different time, a lighthouse beam gone dark, a snail that has
wandered off, a lantern that turned teal. Find them all before the clock
runs out.

## The four scenes

| Scene | Mood | Clock |
| --- | --- | --- |
| The Painter's Studio | dusk light, wet paint, one sleeping cat | 2:30 |
| Harbor at Dusk | last light, homebound sails, one lit lamp | 2:45 |
| The Glasshouse | morning glass, green shade, slow snails | 2:45 |
| The Night Market | lantern light, soup steam, sweet oranges | 3:00 |

Each scene hides **8 differences** (32 in all): objects appearing or
vanishing, colours changing, patterns swapping, things drifting to a new
place. All artwork is drawn in code on a canvas — no image files — and all
sound is synthesised with WebAudio.

## How to play

- **Mouse:** click a difference in either picture. Found differences are
  ringed in gold on *both* prints, with a numbered badge; the header and
  footer always show how many remain.
- **Keyboard:** arrow keys (or WASD) steer the crosshair — it crosses into
  the other picture at the gutter — and **Enter** confirms. **H** spends a
  hint, **R** restarts the scene, **P** pauses, **M** mutes, **Esc**
  returns to the scene shelf, **1–4** pick a scene there.
- A miss costs **five seconds** and 25 points, with a shake and a buzz.
- **Three hints** per scene ring one hiding difference on both prints;
  hints have an eight-second cooldown and cost 50 points.
- Quick successive finds build a **combo** worth bonus points.
- Finishing earns a time bonus and **1–3 stars** per scene (few mistakes,
  few hints, time to spare). Clear all four for the final atelier rating.
  Best stars and scores are remembered in `localStorage`.

`?seed=N` makes a run reproducible (decorative scatter and hint order).
`?shot=cover|harbor|glasshouse|complete|title` freezes a staged moment of
real play for screenshots.

## Run it

The game is static files with no build step and no network requests:

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

or open `game/index.html` through any static file server. Node 22+ for the
helper scripts; a desktop browser to play.

## Handing in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`
(copied unchanged from the competition kit). Two runs over the same tree
produce byte-identical output.

## Layout

- `game/index.html`, `game/style.css` — page chrome; the game is one canvas.
- `game/src/game.js` — state, input, chrome, overlays, screenshot staging.
- `game/src/scene-studio.js`, `scene-harbor.js`, `scene-glasshouse.js`,
  `scene-market.js` — the four illustrated scenes and their differences.
- `game/src/draw.js`, `rng.js`, `audio.js` — drawing primitives, seeded
  randomness, synthesised sound.
- `screenshots/` — four real renders of the game (cover first).
- `shots.json` — the screenshot staging queries.
- `serve.ts`, `main.ts` — local preview and the hand-in program.

## License

MIT — see [LICENSE](LICENSE).
