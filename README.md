# Mothlight Beacon

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/abet-muse/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/abet-muse/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

An original point-and-click adventure, drawn entirely with canvas code.
Dusk is falling on the harbor and the great lamp of the lighthouse stands
dark. Wren, the young apprentice keeper, must relight it — with help from
Biscuit, a scarlet parrot who knows where everything in the lamp room is
hidden, usually because he hid it there himself.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). The game loads nothing from the network and plays entirely
with the mouse:

1. **Talk to Biscuit the parrot** — he reveals where the brass key is hidden.
2. **Click the flowerpot** to take the **Brass Key**.
3. **Click the oil can** on the shelf to take the **Oil Can**.
4. Select the Brass Key in the inventory, then click the **rusty hatch** to unlock it.
5. Select the Oil Can, then click the **lamp gears** to oil them.
6. Click the **great lamp** to light the beacon and finish the quest.

Hotspots glow with a dashed halo and a name chip; hovering changes the
cursor. Clicking an inventory item selects it, and `Esc` clears the
selection. Examining anything with the wrong item answers with a hint, and
Biscuit's lines change as the story moves — he remembers what you have done.
Finishing the game shows a scorecard (puzzles solved, items used, time)
with a Play Again button.

## How it is built

Plain ES modules under `game/src/`, no build step and no dependencies:

- `state.js` — one plain state object: puzzle flags, inventory, dialogue.
- `hotspots.js` — the six hotspots, the chain rules behind them, Biscuit's
  memory of earlier chats, and a hint line for every wrong-item click.
- `scene.js` — the painted lamp room and harbor, plus the per-beat colour
  grades and the scene-only grain pass.
- `characters.js` — Wren (four poses) and Biscuit (bob, flutter, alert and
  celebration beats), drawn entirely in canvas code.
- `ui.js` — hotspot markers and name chips, the speech bubble, dialogue bar,
  inventory strip, effects and the victory scorecard.
- `main.js` — canvas boot, mouse/keyboard input, the render loop, and the
  staged screenshot states.

The six-step chain: **talk** to Biscuit → **take the key** from the
flowerpot → **take the oil can** → **unlock the hatch** with the key →
**oil the gears** with the can → **light the great lamp**.

## Layout

- `main.ts` — the hand-in program (Node 22, standard library only): copies
  `game/` and `screenshots/` to the output directory and writes
  `dossier.json` with the vendored make.fun library.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `game/index.html` — the page; everything it loads lives under `game/`.
- `game/src/state.js` — game state, inventory and the puzzle flags.
- `game/src/scene.js` — the painted lamp room, harbor, lamp, gears and hatch.
- `game/src/characters.js` — Wren the keeper and Biscuit the parrot.
- `game/src/hotspots.js` — the six hotspots and the story logic behind them.
- `game/src/ui.js` — dialogue bar, inventory strip, hotspot markers, victory panel.
- `game/src/main.js` — boot, input, the render loop and staged screenshot states.
- `screenshots/` — four real renders of the game (opening, Biscuit's hint,
  the hatch payoff, the lit beacon), taken in Chromium.

Staged screenshot states are available as `game/index.html?shot=start`,
`?shot=talk`, `?shot=payoff` and `?shot=victory`.

## License

MIT — see `LICENSE`.
