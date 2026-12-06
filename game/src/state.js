// state.js — the whole mutable state of Mothlight Beacon, and nothing else.
// One plain object, created fresh by createGameState() so Play Again is just
// "make a new one". The puzzle chain is a line of flags, in story order:
// talk to Biscuit -> take the brass key -> take the oil can -> unlock the
// hatch with the key -> oil the gears with the can -> light the great lamp.

export const ITEM_KEY = 'brass-key';
export const ITEM_OIL = 'oil-can';

// The two inventory objects, in the order they are earned.
export const ITEM_DEFS = [
  { id: ITEM_KEY, name: 'Brass Key', hint: 'A heavy brass key, green at the edges.' },
  { id: ITEM_OIL, name: 'Oil Can', hint: 'A copper oil can, still half full.' },
];

export function createGameState() {
  return {
    // Puzzle flags, in chain order.
    talkedToBiscuit: false,
    hasKey: false,
    hasOil: false,
    hatchOpen: false,
    gearsOiled: false,
    beaconLit: false,
    // Biscuit remembers: how often Wren has chatted with him this run.
    biscuitChats: 0,
    // Inventory: item ids in pickup order, plus the selected one (or null).
    inventory: [],
    selectedItem: null,
    // The line currently spoken in the dialogue bar, and who says it.
    dialogue: 'Dusk is falling and the great lamp is dark. The harbor needs its light back.',
    speaker: 'Wren',
    // One-shot visual effects: { kind, x, y, until } in performance milliseconds.
    effects: [],
    // When this run began (performance.now clock) and the frozen finish time.
    startedAt: 0,
    finishedMs: null,
    // Wren's standing position; she walks toward a hotspot when it is used.
    wrenX: 300,
    wrenTargetX: 300,
    // Wren's pose, mapped to game state: 'idle' (attentive/ready), 'talk'
    // (curious tilt toward Biscuit), 'payoff' (leaning in, arm extended,
    // holding the key), 'victory' (arm raised, open-mouth wonder).
    wrenPose: 'idle',
    // The staged screenshot mode ('start' | 'talk' | 'payoff' | 'victory')
    // when this state was built for a screenshot, else null. The colour
    // grade, the cover-frame treatment and the camera all key off it; live
    // play leaves it null and the grade maps to game progress instead.
    shotMode: null,
  };
}

// Give the player an item: it joins the inventory strip and is auto-selected,
// because the natural next step in this story is to use what you just found.
export function giveItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
  if (itemId === ITEM_KEY) state.hasKey = true;
  if (itemId === ITEM_OIL) state.hasOil = true;
  state.selectedItem = itemId;
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

// The victory clock: live while playing, frozen once the beacon is lit.
export function elapsedMs(state, now) {
  if (state.finishedMs !== null) return state.finishedMs;
  if (state.startedAt === 0) return 0;
  return Math.max(0, now - state.startedAt);
}

export function formatClock(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

// How many of the three puzzle beats are done (unlock, oil, light).
export function puzzlesSolved(state) {
  return (state.hatchOpen ? 1 : 0) + (state.gearsOiled ? 1 : 0) + (state.beaconLit ? 1 : 0);
}
