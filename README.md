# Lullock — a bedtime puzzle that dims you to sleep

[![make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/competitions/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/gugugagagugugaga313-boop/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95-entry/rank.svg)](https://make.fun/competitions/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/gugugagagugugaga313-boop/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95-entry/reward.svg)](https://make.fun/competitions/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

An entry for [Lullock: the bedtime puzzle that dims you to sleep](https://make.fun/competitions/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) on make.fun.

## How to play

Serve `game/` with any static server and open `game/index.html` in desktop Chrome. No install, no network, no account.

```
npx serve game
# or: python3 -m http.server --directory game 8080
```

Eight lanterns circle a sleepy moon. Each lantern belongs in its own hollow. Click a lantern to turn it one hollow clockwise (right-click, or shift-click, to turn it back), or use the arrow keys. There is no score, no timer, no fail state and no fast action.

As each lantern comes home, the scene dims a little and the soft hum quiets a little — eight small steps from a bright opening to a dim dusk. When every lantern is home, Lullock closes with three slow breaths: breathe in for four, out for six. Then sleep well.

## What is in here

- `game/index.html` — the page: a canvas stage, a breathing overlay, soft buttons.
- `game/style.css` — the low-contrast night palette.
- `game/src/lullock-config.js` — every number that shapes the night.
- `game/src/lullock-state.js` — the session: lanterns, phases, the night-line.
- `game/src/lullock-rings.js` — turning a lantern, and easing the dark.
- `game/src/lullock-dim.js` — how dim the night looks, and how quiet it sounds.
- `game/src/lullock-sound.js` — the hum and the chime, synthesised, no audio files.
- `game/src/lullock-draw.js` — drawing the sky, the moon, the hollows, the lanterns.
- `game/src/lullock-input.js` — mouse, touch and keyboard.
- `game/src/lullock-shots.js` — `?shot=start|mid|end` stands the evening at the opening, halfway, or the breathing cue, for screenshots.
- `game/src/lullock-main.js` — the evening itself: boot, loop, breathing.
- `main.ts` — the hand-in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `screenshots/` — three real renders of the game: the bright opening, the dimmed middle, the closing breath.

## License

MIT. See [LICENSE](LICENSE).
