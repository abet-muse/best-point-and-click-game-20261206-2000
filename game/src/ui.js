// ui.js — everything drawn over the scene: the glowing hotspot markers with
// their name chips, Biscuit's speech bubble, the dialogue bar, the inventory
// strip, one-shot sparkle effects, and the victory panel with Play Again.
//
// Architecture: pure painters plus the two hit-test helpers the input code
// shares with the painters — inventoryItemAt()/inventorySlotRect() for the
// strip and playAgainRect() for the scorecard button — so what is drawn is
// exactly what can be clicked. Nothing here mutates puzzle state.

import { ITEM_DEFS, ITEM_KEY, ITEM_OIL, formatClock, puzzlesSolved } from './state.js';
import { SCENE_BOTTOM } from './scene.js';

export const DIALOGUE_TOP = SCENE_BOTTOM;        // 548
export const INVENTORY_TOP = 634;                // the strip is 86px: under 12% of 720
export const PLAY_AGAIN_RECT = { x: 36, y: 106, w: 168, h: 32 };

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Word-wrap a line into at most `maxLines` lines that fit `maxWidth`.
export function wrapText(ctx, text, maxWidth, maxLines) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
      if (lines.length === maxLines) return lines;
    } else {
      line = trial;
    }
  }
  if (line !== '' && lines.length < maxLines) lines.push(line);
  return lines;
}

// The inventory icon for the brass key, drawn in a 44px box at (x, y).
export function paintKeyIcon(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(14, 14, 9, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(20, 20); ctx.lineTo(36, 36); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(30, 30); ctx.lineTo(38, 24); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(26, 26); ctx.lineTo(32, 20); ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath(); ctx.arc(10, 10, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// The inventory icon for the oil can, drawn in a 44px box at (x, y).
export function paintOilCanIcon(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#c47b3a';
  roundRect(ctx, 8, 18, 26, 20, 5); ctx.fill();
  ctx.fillStyle = '#e09a52';
  roundRect(ctx, 11, 21, 20, 7, 3); ctx.fill();
  ctx.strokeStyle = '#96622a'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(32, 22); ctx.quadraticCurveTo(42, 12, 43, 5); ctx.stroke();
  ctx.beginPath(); ctx.arc(15, 28, 7, Math.PI * 0.6, Math.PI * 1.7); ctx.stroke();
  ctx.fillStyle = '#96622a';
  ctx.fillRect(17, 11, 8, 7);
  ctx.restore();
}

export function paintItemIcon(ctx, itemId, x, y, scale = 1) {
  if (itemId === ITEM_KEY) paintKeyIcon(ctx, x, y, scale);
  else if (itemId === ITEM_OIL) paintOilCanIcon(ctx, x, y, scale);
}

// Hotspot markers: a warm pulsing halo around each usable place, plus a name
// chip so the room reads at a glance. The hovered hotspot burns brighter.
export function paintHotspotMarkers(ctx, state, hotspots, hoveredId, t) {
  for (const h of hotspots) {
    const cx = h.x + h.w / 2;
    const cy = h.y + h.h / 2;
    const hovered = hoveredId === h.id;
    const pulse = 0.72 + 0.28 * Math.sin(t / 380 + h.x);
    ctx.save();
    ctx.strokeStyle = hovered ? 'rgba(255,214,110,0.98)' : `rgba(255,196,86,${0.62 * pulse})`;
    ctx.lineWidth = hovered ? 3.4 : 2.4;
    ctx.setLineDash([9, 7]);
    ctx.lineDashOffset = -t / 40;
    roundRect(ctx, h.x, h.y, h.w, h.h, 12); ctx.stroke();
    ctx.setLineDash([]);
    // A warm dot at the heart of the hotspot.
    ctx.fillStyle = hovered ? 'rgba(255,230,160,0.95)' : `rgba(255,205,110,${0.7 * pulse})`;
    ctx.beginPath(); ctx.arc(cx, cy, hovered ? 6 : 4.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // The name chip, centred above the hotspot and kept inside the canvas.
    ctx.font = '600 14.5px Georgia, serif';
    const w = ctx.measureText(h.label).width + 20;
    let chipX = cx - w / 2;
    chipX = Math.max(6, Math.min(1280 - w - 6, chipX));
    const chipY = Math.max(6, h.y - 30);
    ctx.fillStyle = hovered ? 'rgba(64,42,10,0.92)' : 'rgba(12,16,26,0.82)';
    roundRect(ctx, chipX, chipY, w, 23, 11); ctx.fill();
    ctx.strokeStyle = hovered ? '#ffd76e' : 'rgba(255,205,110,0.65)';
    ctx.lineWidth = 1.2;
    roundRect(ctx, chipX, chipY, w, 23, 11); ctx.stroke();
    ctx.fillStyle = '#ffe9b0';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(h.label, chipX + w / 2, chipY + 12);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  }
}

// Biscuit's speech bubble, shown while his line is the current dialogue.
// Anchored on the empty right wall BELOW the shelf and LEFT of Biscuit's
// hotspot (x 790–1058, y 208–272): it covers no hotspot outline and no
// name chip — in particular not the Oil Can hotspot (946–1032, 92–158) or
// its chip (y 62–85) above the shelf. Its tail reaches toward Biscuit's
// beak but stops short of his hotspot's left edge (x 1092).
export function paintSpeechBubble(ctx, state, t) {
  if (state.speaker !== 'Biscuit') return;
  const bob = Math.sin(t / 480) * 3;
  const bx = 790, by = 208 + bob * 0.4, bw = 268, bh = 64;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.38)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = 'rgba(252,248,238,0.97)';
  roundRect(ctx, bx, by, bw, bh, 14); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#8a2f35'; ctx.lineWidth = 2;
  roundRect(ctx, bx, by, bw, bh, 14); ctx.stroke();
  // The tail: a slim wedge from the bubble's right edge toward the beak,
  // tip at x 1086 — six pixels clear of the parrot hotspot outline.
  ctx.beginPath();
  ctx.moveTo(bx + bw - 2, by + 22);
  ctx.lineTo(bx + bw + 28, by + 30);
  ctx.lineTo(bx + bw - 2, by + 44);
  ctx.closePath();
  ctx.fillStyle = 'rgba(252,248,238,0.97)'; ctx.fill();
  ctx.strokeStyle = '#8a2f35'; ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(bx + bw - 2, by + 22); ctx.lineTo(bx + bw + 28, by + 30); ctx.lineTo(bx + bw - 2, by + 44);
  ctx.stroke();
  ctx.fillStyle = '#5d1f26';
  ctx.font = '700 17px Georgia, serif';
  ctx.fillText('SQUAWK! The brass key?', bx + 16, by + 27);
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('Check the flowerpot, keeper!', bx + 16, by + 50);
}

// The dialogue bar: a dark translucent plate, the speaker's name in warm
// gold, and up to two wrapped lines of crisp light text.
export function paintDialogueBar(ctx, state) {
  ctx.fillStyle = 'rgba(10,14,22,0.82)';
  ctx.fillRect(0, DIALOGUE_TOP, 1280, INVENTORY_TOP - DIALOGUE_TOP);
  ctx.fillStyle = 'rgba(255,205,110,0.5)';
  ctx.fillRect(0, DIALOGUE_TOP, 1280, 2);
  ctx.font = '700 16px Georgia, serif';
  ctx.fillStyle = state.speaker === 'Biscuit' ? '#ff9d8a' : '#ffd76e';
  ctx.fillText(state.speaker.toUpperCase(), 26, DIALOGUE_TOP + 30);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#f4f1e6';
  const lines = wrapText(ctx, state.dialogue, 1210, 2);
  lines.forEach((line, i) => {
    ctx.fillText(line, 26, DIALOGUE_TOP + 58 + i * 24);
  });
  // A small hint of the controls at the bar's right edge.
  ctx.font = '12.5px Georgia, serif';
  ctx.fillStyle = 'rgba(244,241,230,0.55)';
  ctx.textAlign = 'right';
  ctx.fillText('Click a glowing hotspot · Esc clears selection', 1254, DIALOGUE_TOP + 30);
  ctx.textAlign = 'left';
}

// The inventory strip: a slim dark band under the dialogue bar holding a slot
// per item, its icon and name; the selected slot glows gold.
export function paintInventory(ctx, state, hoveredSlot) {
  ctx.fillStyle = 'rgba(16,20,30,0.96)';
  ctx.fillRect(0, INVENTORY_TOP, 1280, 720 - INVENTORY_TOP);
  ctx.fillStyle = 'rgba(255,205,110,0.35)';
  ctx.fillRect(0, INVENTORY_TOP, 1280, 2);
  ctx.font = '700 13px Georgia, serif';
  ctx.fillStyle = 'rgba(244,241,230,0.6)';
  ctx.fillText('INVENTORY', 26, INVENTORY_TOP + 22);

  if (state.inventory.length === 0) {
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillStyle = 'rgba(244,241,230,0.5)';
    ctx.fillText('Empty pockets — for now. The room is full of useful things.', 26, INVENTORY_TOP + 52);
  }

  state.inventory.forEach((itemId, i) => {
    const def = ITEM_DEFS.find((d) => d.id === itemId);
    const slot = inventorySlotRect(i);
    const selected = state.selectedItem === itemId;
    const hovered = hoveredSlot === itemId;
    ctx.fillStyle = selected ? 'rgba(255,183,77,0.22)' : 'rgba(255,255,255,0.06)';
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 10); ctx.fill();
    ctx.strokeStyle = selected ? '#ffd76e' : hovered ? 'rgba(255,215,110,0.7)' : 'rgba(255,255,255,0.22)';
    ctx.lineWidth = selected ? 2.6 : 1.4;
    roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 10); ctx.stroke();
    paintItemIcon(ctx, itemId, slot.x + 12, slot.y + 10, 1);
    ctx.font = '700 16px Georgia, serif';
    ctx.fillStyle = '#f7ead0';
    ctx.fillText(def.name, slot.x + 66, slot.y + 32);
    ctx.font = '12.5px Georgia, serif';
    ctx.fillStyle = 'rgba(244,241,230,0.62)';
    ctx.fillText(selected ? 'Selected — click a hotspot to use it' : def.hint, slot.x + 66, slot.y + 54);
  });

  // The quest line at the strip's right: what remains to be done.
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = 'rgba(244,241,230,0.75)';
  ctx.textAlign = 'right';
  const quest = state.beaconLit
    ? 'Quest complete — the harbor is lit.'
    : `Quest: light the great lamp · ${puzzlesSolved(state)}/3 steps done`;
  ctx.fillText(quest, 1254, INVENTORY_TOP + 52);
  ctx.textAlign = 'left';
}

// Geometry of the i-th inventory slot, shared by painting and clicking.
export function inventorySlotRect(i) {
  return { x: 150 + i * 356, y: INVENTORY_TOP + 10, w: 340, h: 66 };
}

export function inventoryItemAt(state, x, y) {
  for (let i = 0; i < state.inventory.length; i++) {
    const s = inventorySlotRect(i);
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return state.inventory[i];
  }
  return null;
}

// One-shot effects: a white-gold flash for the hatch and lamp, rising
// sparkles for the oiled gears. Each effect lives until its `until` time.
export function paintEffects(ctx, state, now) {
  state.effects = state.effects.filter((e) => now < e.until);
  for (const e of state.effects) {
    const life = 1 - (e.until - now) / 1400;
    if (e.kind === 'flash') {
      ctx.fillStyle = `rgba(255,240,190,${0.55 * (1 - life)})`;
      ctx.beginPath(); ctx.arc(e.x, e.y, 30 + life * 130, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(255,214,110,${0.9 * (1 - life)})`;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(e.x, e.y, 16 + life * 90, 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(170,220,255,0.9)';
      for (let i = 0; i < 9; i++) {
        const sx = e.x + Math.sin(i * 2.4 + life * 3) * (18 + i * 6);
        const sy = e.y - life * (30 + i * 7);
        ctx.beginPath(); ctx.arc(sx, sy, 2.6 * (1 - life) + 0.8, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
}

// The victory panel: a semi-transparent dark plate in the upper-left, over
// the window's corner only — it never covers a hotspot chip or the dialogue.
// It carries the scorecard and the Play Again button.
export function paintVictoryPanel(ctx, state, elapsedText) {
  if (!state.beaconLit) return;
  const px = 14, py = 12, pw = 388, ph = 136;
  ctx.fillStyle = 'rgba(10,14,22,0.86)';
  roundRect(ctx, px, py, pw, ph, 14); ctx.fill();
  ctx.strokeStyle = '#ffd76e'; ctx.lineWidth = 2;
  roundRect(ctx, px, py, pw, ph, 14); ctx.stroke();
  ctx.font = '800 25px Georgia, serif';
  ctx.fillStyle = '#ffd76e';
  ctx.fillText('BEACON LIT!', px + 22, py + 38);
  ctx.font = '15.5px Georgia, serif';
  ctx.fillStyle = '#f4f1e6';
  ctx.fillText('Quest complete — the harbor shines again.', px + 22, py + 64);
  ctx.font = '14.5px Georgia, serif';
  ctx.fillStyle = 'rgba(244,241,230,0.85)';
  ctx.fillText(`Solved 3/3 · Items used 2/2 · Time ${elapsedText}`, px + 22, py + 88);
  // Play Again.
  const b = PLAY_AGAIN_RECT;
  ctx.fillStyle = '#c47b2a';
  roundRect(ctx, px + b.x - 14, py + b.y - 12, b.w, b.h, 9); ctx.fill();
  ctx.strokeStyle = '#ffd76e'; ctx.lineWidth = 1.6;
  roundRect(ctx, px + b.x - 14, py + b.y - 12, b.w, b.h, 9); ctx.stroke();
  ctx.font = '700 16px Georgia, serif';
  ctx.fillStyle = '#fff6d8';
  ctx.textAlign = 'center';
  ctx.fillText('Play Again', px + b.x - 14 + b.w / 2, py + b.y - 12 + 21);
  ctx.textAlign = 'left';
}

// Where the Play Again button actually sits on the canvas (panel offset in).
export function playAgainRect() {
  return { x: 14 + PLAY_AGAIN_RECT.x - 14, y: 12 + PLAY_AGAIN_RECT.y - 12, w: PLAY_AGAIN_RECT.w, h: PLAY_AGAIN_RECT.h };
}
