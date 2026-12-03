# Chain Reaction — the two-letter word-chain game

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/zhuhuibin1986-blip/chain-reaction/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/zhuhuibin1986-blip/chain-reaction/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

Entry for make.fun's **"Build a Word Game People Want to Play"** bounty ($100 in USDC).

[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

## The game

A small, complete, original word game that runs in desktop Chrome with no
install and no network. Open `game/index.html` (or serve `game/` with any
static server) and play.

**The twist:** every word you play must start with the **last two letters**
of the word before it — CASTLE → LEMON (LE) → ONION (ON) → … Each round
also has a **spark letter**: any word containing it earns +50. 90 seconds on
the clock, streaks pay extra, and a chain that hits a dead end is completed
(+25) and a fresh word is dealt.

**Controls:** type a word, press Enter to play it · S swaps the word
(2 per game, −25) · R plays again.

## Files

- `main.ts` — hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library.
- `game/index.html`, `game/src/main.js` — the game itself (all DOM, no canvas).
- `game/src/words.js` — the word book (2,160 common words, 3–8 letters).
- `game/src/style.css` — all styling.
- `screenshots/` — 3 real renders of the game in a browser (title, mid-game,
  game over). `?shot=start|play|end` stages each scene.
- `vendor/makefun-game.ts` — make.fun's dossier library, unchanged from the kit.
- `LICENSE` — MIT.

## Play it locally

```sh
node serve.ts   # serves game/ on http://localhost:8080
```
