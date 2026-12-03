# word-bloom-20261203

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/xkwll/word-bloom-20261203/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/xkwll/word-bloom-20261203/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Word Bloom — chain words, grow the garden

A small, complete, original word game for desktop Chrome. No install, no
network: serve `game/` with any static server and open `index.html`.

## The wordplay at its heart

Every word must **start with the last letter of the word before it**.
A clue hides one word in a bed of letter tiles. Find it, and the next
round's hidden word starts with its last letter — APPLE leads to a word
starting with E, and so on. Each word found plants a flower on the chain
strip. Six rounds, three tries a round.

## Rules

- Read the clue. It hides one word among the letter tiles.
- Build a word from the tiles, using each tile at most once.
- A word needs at least 3 letters and must start with the chain letter
  shown at the top. Garden words score 10 points a letter; finding the
  hidden word earns +25 more.
- A word that is not in the garden costs one try. After three misses the
  hidden word is revealed and the chain grows from it.
- Hint (once a round) reveals the hidden word's first letter for −10 points.

## Controls

- Mouse: click letter tiles and buttons.
- Keyboard: type letters to pick tiles, Enter submits, Backspace undoes
  the last letter, Esc clears the word. Enter also starts the game.

## How to run

```
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome.

`?seed=N` fixes the garden; `?shot=start|play|end&seed=N` stages a
screenshot scene of the real game.

## Files

- `game/index.html` — the page and its three screens (how to play, play, end).
- `game/styles.css` — the garden look.
- `game/src/words.js` — the word pool and its clues.
- `game/src/random.js` — the seeded generator that grows each garden.
- `game/src/game.js` — the pure rules: chain, tiles, scoring, tries.
- `game/src/render.js` — the screen painter.
- `game/src/shots.js` — the screenshot scenes, driven by the real rules.
- `game/src/main.js` — boot, keyboard and mouse.
- `main.ts` — hands `game/` and `screenshots/` in as the entry.
