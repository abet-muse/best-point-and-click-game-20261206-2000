// main.js — boots Mothlight Beacon: canvas, input, the render loop, and the
// staged screenshot states (?shot=start|talk|payoff|victory) that freeze the
// game at four story moments for its maker's screenshots. In a staged state
// the inventory is pre-populated with both items, as the bounty allows, so
// every screenshot shows the complete game at once.

import { createGameState, elapsedMs, formatClock, ITEM_KEY, ITEM_OIL } from './state.js';
import { paintScene, paintGrade, paintGrain } from './scene.js';
import { paintWren, paintBiscuit } from './characters.js';
import { HOTSPOTS, hotspotAt, interact, examineRoom } from './hotspots.js';
import {
  paintHotspotMarkers, paintSpeechBubble, paintDialogueBar, paintInventory,
  paintEffects, paintVictoryPanel, inventoryItemAt, playAgainRect,
} from './ui.js';

const WIDTH = 1280;
const HEIGHT = 720;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
canvas.width = WIDTH;
canvas.height = HEIGHT;

const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');
const staged = shotMode !== null;
// Staged frames hold a fixed clock so the glow pulse and the beam sit at a
// photogenic phase, identical on every render.
const STAGED_T = 1500;

let state = createGameState();
let hoveredHotspot = null;
let hoveredSlot = null;
let lastDialogue = '';

function applyStagedState(mode) {
  state.shotMode = mode;
  // Every staged frame shows both inventory items, whatever the moment. The
  // items are placed in the strip directly, without the pickup flags, so the
  // room still shows its props (the oil can on its shelf, the key's glint in
  // the flowerpot) exactly as a player mid-story would see them.
  state.inventory.push(ITEM_KEY, ITEM_OIL);
  state.selectedItem = null;
  if (mode === 'start') {
    state.wrenPose = 'idle';
    state.talkedToBiscuit = true;
    state.dialogue = 'Dusk is falling and the great lamp is dark. Biscuit hid the brass key — the harbor needs its light back.';
    state.speaker = 'Wren';
  } else if (mode === 'talk') {
    state.wrenPose = 'talk';
    state.talkedToBiscuit = true;
    state.biscuitChats = 1;
    state.dialogue = '“SQUAWK! Lamp’s dark, keeper! Brass key? Flowerpot! Flowerpot! I hid it where the orchid sleeps!”';
    state.speaker = 'Biscuit';
  } else if (mode === 'payoff') {
    state.wrenPose = 'payoff';
    state.talkedToBiscuit = true;
    state.biscuitChats = 2;
    state.hatchOpen = true;
    state.selectedItem = ITEM_KEY;
    state.dialogue = 'The rusted latch gives way. The hatch creaks open on the lamp-room stores below!';
    state.speaker = 'Wren';
    // A flash frozen mid-bloom at the staged render time (STAGED_T + 500).
    state.effects.push({ kind: 'flash', x: 990, y: 502, until: STAGED_T + 1700 });
  } else if (mode === 'victory') {
    state.wrenPose = 'victory';
    state.talkedToBiscuit = true;
    state.biscuitChats = 4;
    state.hasKey = true;
    state.hasOil = true;
    state.hatchOpen = true;
    state.gearsOiled = true;
    state.beaconLit = true;
    state.finishedMs = 161000;
    state.dialogue = 'The wick catches — the great lamp blazes to life and throws its beam across the harbor!';
    state.speaker = 'Wren';
  }
}

if (staged) {
  applyStagedState(shotMode);
} else {
  state.startedAt = performance.now();
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (WIDTH / rect.width),
    y: (event.clientY - rect.top) * (HEIGHT / rect.height),
  };
}

function resetGame(now) {
  state = createGameState();
  state.startedAt = now;
  hoveredHotspot = null;
  hoveredSlot = null;
}

canvas.addEventListener('mousemove', (event) => {
  const p = canvasPoint(event);
  const hotspot = hotspotAt(p.x, p.y);
  hoveredHotspot = hotspot ? hotspot.id : null;
  hoveredSlot = inventoryItemAt(state, p.x, p.y);
  const overButton = state.beaconLit && insideRect(p, playAgainRect());
  canvas.style.cursor = hotspot || hoveredSlot || overButton ? 'pointer' : 'default';
});

canvas.addEventListener('click', (event) => {
  if (staged) return; // staged frames are for looking, not playing
  const now = performance.now();
  const p = canvasPoint(event);
  if (state.beaconLit && insideRect(p, playAgainRect())) {
    resetGame(now);
    return;
  }
  const item = inventoryItemAt(state, p.x, p.y);
  if (item) {
    state.selectedItem = state.selectedItem === item ? null : item;
    return;
  }
  const hotspot = hotspotAt(p.x, p.y);
  if (hotspot) interact(state, hotspot, now);
  else examineRoom(state, p.x);
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') state.selectedItem = null;
});

function insideRect(p, r) {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

function frame(now) {
  const t = staged ? STAGED_T : now;
  // Wren walks: ease her standing position toward the last place she used.
  if (!staged) {
    const dx = state.wrenTargetX - state.wrenX;
    if (Math.abs(dx) > 1) state.wrenX += dx * 0.08;
    else state.wrenX = state.wrenTargetX;
  }
  // Camera variety for the staged talk/payoff frames only: the whole
  // picture — scene, characters, grade, grain, hotspot outlines and chips,
  // speech bubble and effects — is scaled together by 1.04 about the scene
  // centre, so every marker stays registered with its prop. The dialogue
  // bar, inventory and victory panel are painted unscaled afterwards.
  const useCamera = staged && (shotMode === 'talk' || shotMode === 'payoff');
  if (useCamera) {
    ctx.save();
    ctx.translate(640, 274);
    ctx.scale(1.04, 1.04);
    ctx.translate(-640, -274);
  }
  paintScene(ctx, state, t);
  paintWren(ctx, state.wrenX, t, state);
  paintBiscuit(ctx, t, state);
  paintGrade(ctx, state);
  paintGrain(ctx);
  paintHotspotMarkers(ctx, state, HOTSPOTS, hoveredHotspot, t);
  paintSpeechBubble(ctx, state, t);
  paintEffects(ctx, state, staged ? STAGED_T + 500 : now);
  if (useCamera) ctx.restore();
  paintDialogueBar(ctx, state);
  paintInventory(ctx, state, hoveredSlot);
  paintVictoryPanel(ctx, state, formatClock(elapsedMs(state, now)));
  if (state.dialogue !== lastDialogue) {
    lastDialogue = state.dialogue;
    status.textContent = `${state.speaker}: ${state.dialogue}`;
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
