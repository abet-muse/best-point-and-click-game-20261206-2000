// hotspots.js — where Wren can click, and what the story does when she does.
// Six hotspots carry one chain: Biscuit's hint -> the flowerpot's key -> the
// shelf's oil can -> key on the hatch -> oil on the gears -> light the lamp.
// Examining anything with the wrong (or no) item answers with a hint line, so
// no click is ever wasted, and Biscuit remembers earlier chats and finds.

import { ITEM_KEY, ITEM_OIL, giveItem } from './state.js';

export const HOTSPOTS = [
  { id: 'parrot', label: 'Biscuit the Parrot', x: 1092, y: 196, w: 122, h: 128, walkTo: 1064 },
  { id: 'flowerpot', label: 'Flowerpot', x: 104, y: 282, w: 112, h: 66, walkTo: 268 },
  { id: 'oilcan', label: 'Oil Can', x: 946, y: 92, w: 86, h: 66, walkTo: 924 },
  { id: 'lamp', label: 'Great Lamp', x: 552, y: 66, w: 176, h: 240, walkTo: 520 },
  { id: 'gears', label: 'Lamp Gears', x: 536, y: 380, w: 208, h: 100, walkTo: 520 },
  { id: 'hatch', label: 'Rusty Hatch', x: 892, y: 462, w: 196, h: 72, walkTo: 838 },
];

export function hotspotAt(x, y) {
  for (const h of HOTSPOTS) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

function say(state, speaker, line) {
  state.dialogue = line;
  state.speaker = speaker;
}

function sparkle(state, hotspot, kind, now) {
  state.effects.push({
    kind,
    x: hotspot.x + hotspot.w / 2,
    y: hotspot.y + hotspot.h / 2,
    until: now + 1400,
  });
}

// Biscuit's lines change with what Wren has already done: he is an NPC who
// remembers, and his hint is the key the whole chain hangs on.
function talkToBiscuit(state) {
  state.wrenPose = 'talk';
  state.biscuitChats += 1;
  if (!state.talkedToBiscuit) {
    state.talkedToBiscuit = true;
    say(state, 'Biscuit', '“SQUAWK! Lamp’s dark, keeper! Brass key? Flowerpot! Flowerpot! I hid it where the orchid sleeps!”');
  } else if (!state.hasKey) {
    say(state, 'Biscuit', '“Flowerpot, Wren! Under the orchid leaves! I counted the petals twice — the key is still there!”');
  } else if (!state.hatchOpen) {
    say(state, 'Biscuit', '“Good key-finding! Now the rusty hatch, keeper — twist it like a bottle top! SQUAWK!”');
  } else if (!state.gearsOiled) {
    say(state, 'Biscuit', '“Hatch open! Gears next — they’re thirstier than I am. Oil can, oil can!”');
  } else if (!state.beaconLit) {
    say(state, 'Biscuit', '“Everything’s ready! Light her up, keeper — make the harbor jealous!”');
  } else {
    say(state, 'Biscuit', '“LOOK at that beam! I taught her everything, you know. SQUAWK!”');
  }
}

function useFlowerpot(state, now) {
  if (state.hasKey) {
    say(state, 'Wren', 'Just the orchid now, smug as you please. The key is already in my pocket.');
  } else if (state.talkedToBiscuit) {
    giveItem(state, ITEM_KEY);
    say(state, 'Wren', 'Under the orchid leaves — the Brass Key! Biscuit really did hide it here.');
  } else {
    say(state, 'Wren', 'A moth orchid, blooming at dusk. Something under its leaves catches the light… I should ask Biscuit.');
  }
}

function useOilCan(state, now) {
  if (state.hasOil) {
    say(state, 'Wren', 'The shelf is bare now — the oil can is in my apron pocket, sloshing softly.');
  } else {
    giveItem(state, ITEM_OIL);
    say(state, 'Wren', 'The copper Oil Can, still half full. Whatever is squeaking in this room is about to stop.');
  }
}

function useHatch(state, hotspot, now) {
  if (state.hatchOpen) {
    say(state, 'Wren', 'The hatch stands open: spare wicks, lamp oil and one very surprised spider below.');
  } else if (state.selectedItem === ITEM_KEY) {
    state.hatchOpen = true;
    state.wrenPose = 'payoff';
    state.selectedItem = null;
    sparkle(state, hotspot, 'flash', now);
    say(state, 'Wren', 'The rusted latch gives way. The hatch creaks open on the lamp-room stores below!');
  } else if (state.selectedItem === ITEM_OIL) {
    say(state, 'Wren', 'Oiling the hatch ring would only make it slippery. This rust wants a key, not a drink.');
  } else {
    say(state, 'Wren', 'The hatch ring is rusted fast. It needs a key — a big brass one, by the look of the lock.');
  }
}

function useGears(state, hotspot, now) {
  if (state.gearsOiled) {
    say(state, 'Wren', 'The gears turn smooth and silent now, shining with fresh oil.');
  } else if (state.selectedItem === ITEM_OIL) {
    state.gearsOiled = true;
    state.wrenPose = 'payoff';
    state.selectedItem = null;
    sparkle(state, hotspot, 'sparkle', now);
    say(state, 'Wren', 'Oil on the gears — they sigh, loosen, and begin to turn. The lamp can breathe again.');
  } else if (state.selectedItem === ITEM_KEY) {
    say(state, 'Wren', 'The key is for locks, not gear teeth. These gears are dry — they want oil.');
  } else if (!state.hatchOpen) {
    say(state, 'Wren', 'The gear train is stiff and dry, and its crank is locked behind the rusty hatch besides.');
  } else {
    say(state, 'Wren', 'The gears are bone dry. A can of oil would set them turning.');
  }
}

function useLamp(state, hotspot, now) {
  if (state.beaconLit) {
    say(state, 'Wren', 'The great lamp burns steady, sweeping the harbor. Every boat out there can find its way home.');
  } else if (!state.hatchOpen) {
    say(state, 'Wren', 'The lamp will not turn: its crank is locked away behind the rusty hatch in the floor.');
  } else if (!state.gearsOiled) {
    say(state, 'Wren', 'I heave the crank — the dry gears shriek and refuse. They need oil before this lamp will turn.');
  } else {
    state.beaconLit = true;
    state.wrenPose = 'victory';
    sparkle(state, hotspot, 'flash', now);
    say(state, 'Wren', 'The wick catches — the great lamp blazes to life and throws its beam across the harbor!');
  }
}

// One click on one hotspot. Returns true when the click landed on a hotspot.
export function interact(state, hotspot, now) {
  if (!hotspot) return false;
  state.wrenPose = state.beaconLit ? 'victory' : 'idle';
  state.wrenTargetX = hotspot.walkTo;
  switch (hotspot.id) {
    case 'parrot': talkToBiscuit(state); break;
    case 'flowerpot': useFlowerpot(state, now); break;
    case 'oilcan': useOilCan(state, now); break;
    case 'hatch': useHatch(state, hotspot, now); break;
    case 'gears': useGears(state, hotspot, now); break;
    case 'lamp': useLamp(state, hotspot, now); break;
    default: break;
  }
  if (state.beaconLit && state.finishedMs === null && state.startedAt > 0) {
    state.finishedMs = now - state.startedAt;
  }
  return true;
}

// A click on empty floor: Wren walks there and remarks on the room, so the
// scene is worth re-reading even off the puzzle path.
export function examineRoom(state, x) {
  state.wrenTargetX = Math.max(120, Math.min(1160, x));
  if (state.beaconLit) {
    say(state, 'Wren', ' lamplight, moths, and one proud parrot. A keeper could ask for no more.'.trim());
  } else {
    say(state, 'Wren', 'Dusk presses at the window and the lamp stands dark. Talk to Biscuit — he always knows something.');
  }
}
