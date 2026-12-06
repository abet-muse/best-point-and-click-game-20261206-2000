// scene.js — paints the lamp room itself: the cool, desaturated room and the
// harbor at dusk beyond its great round window, the Fresnel lamp and its
// gears, the shelf, the flowerpot, the rusty floor hatch. Characters live in
// characters.js; the furniture that is also a prop (the oil can) is painted
// here so it can vanish from the shelf once Wren pockets it.
//
// Architecture: paintScene() paints back to front (room, window and harbor,
// props, gears, lamp, hatch, atmosphere, foreground). paintGrain() textures
// the scene only and runs before any character or UI is drawn; paintGrade()
// lays the per-beat colour washes over scene and characters, under the UI.

export const SCENE_BOTTOM = 548; // the dialogue bar begins here
export const FLOOR_Y = 470;      // where the floorboards begin

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// The dusk harbor seen through the window: layered sky, a low moon, headland
// silhouettes, masts and hulls, and slow light on the water.
function paintHarbor(ctx, t) {
  const sky = ctx.createLinearGradient(0, 40, 0, 330);
  sky.addColorStop(0, '#2c2a55');
  sky.addColorStop(0.45, '#7a4460');
  sky.addColorStop(0.75, '#d97b4a');
  sky.addColorStop(1, '#f2a65e');
  ctx.fillStyle = sky;
  ctx.fillRect(52, 42, 436, 300);

  // Moon and its halo, upper right of the window.
  const halo = ctx.createRadialGradient(408, 96, 4, 408, 96, 60);
  halo.addColorStop(0, 'rgba(250,240,210,0.85)');
  halo.addColorStop(1, 'rgba(250,240,210,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(338, 26, 140, 140);
  ctx.fillStyle = '#f7ecd2';
  ctx.beginPath(); ctx.arc(408, 96, 17, 0, Math.PI * 2); ctx.fill();

  // Stars fading in at the top of the sky.
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  const stars = [[90, 70], [150, 54], [215, 84], [285, 58], [330, 92], [120, 120], [255, 128]];
  for (const [sx, sy] of stars) { ctx.fillRect(sx, sy, 2, 2); }

  // Far headland and a tiny far lighthouse with its own small beam.
  ctx.fillStyle = '#3a2c4e';
  ctx.beginPath();
  ctx.moveTo(52, 268); ctx.lineTo(150, 232); ctx.lineTo(238, 258); ctx.lineTo(300, 246); ctx.lineTo(300, 342); ctx.lineTo(52, 342);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#241b38';
  ctx.fillRect(258, 208, 12, 42);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(260, 204, 8, 7);
  ctx.fillStyle = 'rgba(255,217,138,0.35)';
  ctx.beginPath();
  ctx.moveTo(268, 207); ctx.lineTo(330, 196); ctx.lineTo(330, 216); ctx.closePath(); ctx.fill();

  // The sea: a warm band with drifting sparkle strokes.
  const sea = ctx.createLinearGradient(0, 268, 0, 342);
  sea.addColorStop(0, '#8a4a52');
  sea.addColorStop(1, '#2e2a52');
  ctx.fillStyle = sea;
  ctx.fillRect(52, 268, 436, 74);
  ctx.strokeStyle = 'rgba(255,205,140,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const y = 282 + i * 9;
    const drift = Math.sin(t / 1400 + i * 1.7) * 8;
    ctx.beginPath(); ctx.moveTo(90 + (i % 3) * 46 + drift, y); ctx.lineTo(150 + (i % 3) * 46 + drift, y); ctx.stroke();
  }

  // Two fishing boats, black against the sunset, masts and rigging.
  paintBoat(ctx, 128, 300, 1);
  paintBoat(ctx, 356, 316, 0.8);
}

function paintBoat(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#191426';
  ctx.beginPath();
  ctx.moveTo(-34, 0); ctx.lineTo(34, 0); ctx.lineTo(24, 13); ctx.lineTo(-24, 13); ctx.closePath(); ctx.fill();
  ctx.fillRect(-2, -44, 3, 44);
  ctx.strokeStyle = '#191426'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(0, -42); ctx.lineTo(-26, -2); ctx.moveTo(0, -42); ctx.lineTo(28, -2); ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(6, -20, 5, 6); // the boat's own little lantern
  ctx.restore();
}

// The room's shell: cool slate walls, timber beams, floorboards, a rug.
// On the cover frame (the staged start shot) the secondary wall dressing
// is painted quieter, so Wren separates from the wall behind her.
function paintRoom(ctx, state) {
  const cover = state && state.shotMode === 'start';
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_BOTTOM);
  wall.addColorStop(0, '#39435c');
  wall.addColorStop(0.7, '#2c3247');
  wall.addColorStop(1, '#232838');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, SCENE_BOTTOM);

  // Timber beams and a skirting line give the wall its structure.
  ctx.fillStyle = '#4a3b2e';
  ctx.fillRect(0, 0, 1280, 16);
  ctx.fillRect(0, 452, 1280, 10);
  ctx.fillRect(516, 0, 18, 452);
  ctx.fillRect(1232, 0, 18, 452);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(0, 16, 1280, 5);

  // Low-contrast wall dressing: faint masonry seams and wood panel lines
  // that give the dark wall grain without competing with the hotspots.
  ctx.strokeStyle = cover ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.045)'; ctx.lineWidth = 1.4;
  for (const y of [92, 168, 244, 320, 396]) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(516, y); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(534, y); ctx.lineTo(1232, y); ctx.stroke();
  }
  ctx.strokeStyle = cover ? 'rgba(0,0,0,0.06)' : 'rgba(0,0,0,0.13)';
  for (const x of [176, 352, 660, 880, 1100]) {
    ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(x, 452); ctx.stroke();
  }
  ctx.strokeStyle = cover ? 'rgba(255,255,255,0.012)' : 'rgba(255,255,255,0.03)';
  for (const x of [178, 354, 662, 882, 1102]) {
    ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(x, 452); ctx.stroke();
  }

  // A hanging lantern on the right wall, clear of every hotspot and chip:
  // a short chain from the beam, a dark cage, a small warm glow.
  ctx.strokeStyle = '#1e222e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(1068, 16); ctx.lineTo(1068, 44); ctx.stroke();
  ctx.fillStyle = '#2c3140';
  roundRect(ctx, 1054, 44, 28, 38, 5); ctx.fill();
  ctx.strokeStyle = '#171a24'; ctx.lineWidth = 2;
  roundRect(ctx, 1054, 44, 28, 38, 5); ctx.stroke();
  const lanternGlow = ctx.createRadialGradient(1068, 63, 2, 1068, 63, 17);
  lanternGlow.addColorStop(0, 'rgba(255,226,150,0.95)');
  lanternGlow.addColorStop(1, 'rgba(240,154,62,0.12)');
  ctx.fillStyle = lanternGlow;
  ctx.beginPath(); ctx.arc(1068, 63, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath(); ctx.ellipse(1068, 92, 20, 4, 0, 0, Math.PI * 2); ctx.fill();

  // Floorboards running away in perspective strokes.
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, SCENE_BOTTOM);
  floor.addColorStop(0, '#5d4630');
  floor.addColorStop(1, '#3e2d1f');
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, 1280, SCENE_BOTTOM - FLOOR_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) {
    const x = 40 + i * 150;
    ctx.beginPath(); ctx.moveTo(x, FLOOR_Y); ctx.lineTo(x - 26, SCENE_BOTTOM); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, FLOOR_Y + 3); ctx.lineTo(1280, FLOOR_Y + 3); ctx.stroke();

  // A worn red rug under Wren's boots.
  ctx.fillStyle = '#7a3040';
  roundRect(ctx, 150, 500, 330, 34, 10); ctx.fill();
  ctx.fillStyle = '#93503f';
  roundRect(ctx, 166, 507, 298, 20, 8); ctx.fill();

  // A framed chart of the coast on the right wall, and a coil of rope.
  ctx.fillStyle = '#c9b489';
  roundRect(ctx, 800, 42, 150, 104, 4); ctx.fill();
  ctx.strokeStyle = '#5d4a2c'; ctx.lineWidth = 5; roundRect(ctx, 800, 42, 150, 104, 4); ctx.stroke();
  ctx.strokeStyle = '#7a6a45'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(812, 120); ctx.bezierCurveTo(850, 84, 890, 118, 938, 74); ctx.stroke();
  ctx.fillStyle = '#33506e';
  ctx.beginPath(); ctx.arc(852, 92, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a2f35';
  ctx.beginPath(); ctx.arc(918, 112, 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(107,83,34,0.85)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(786, 516, 17, 8, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(786, 516, 9, 4.4, 0, 0, Math.PI * 2); ctx.stroke();

  // Cover frame only: a flat wall-colour wash knocks the chart and the
  // rope coil back a step, so the eye lands on Wren and the lamp first.
  if (cover) {
    ctx.fillStyle = 'rgba(47,55,76,0.26)';
    roundRect(ctx, 800, 42, 150, 104, 4); ctx.fill();
    ctx.beginPath(); ctx.ellipse(786, 516, 19, 10, 0, 0, Math.PI * 2); ctx.fill();
  }
}

// A soft elliptical patch: a radial gradient drawn in a scaled frame, so
// the falloff is elliptical with no hard edge. `mode` is the composite op.
function softEllipse(ctx, cx, cy, rx, ry, rgb, alpha, mode = 'source-over') {
  ctx.save();
  ctx.globalCompositeOperation = mode;
  ctx.translate(cx, cy);
  ctx.scale(rx, ry);
  const g = ctx.createRadialGradient(0, 0, 0.1, 0, 0, 1);
  g.addColorStop(0, `rgba(${rgb},${alpha})`);
  g.addColorStop(0.65, `rgba(${rgb},${alpha * 0.55})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// v5 lighting pass, part 1 — directional light falloff on the bare wall,
// painted over paintRoom and under the window, props and characters, so the
// large flat wall spans gain tonal depth with no new props or texture.
// Warm pools are shaped from the room's two existing sources only: the
// hanging lantern on the right wall (1068, 63) and the great window on the
// left (its harbour light centred near 270, 195). Against them, a cool
// falloff darkens toward the centre-bottom and the lower corners — away
// from both sources — plus a gentle cool shade along the top centre.
function paintWallLight(ctx) {
  // Warm pool from the hanging lantern, with a smaller hotter core.
  softEllipse(ctx, 1068, 84, 340, 264, '255,196,105', 0.16, 'screen');
  softEllipse(ctx, 1068, 63, 156, 122, '255,216,142', 0.13, 'screen');
  // Warm spill from the window, reaching right and down into the room.
  softEllipse(ctx, 270, 195, 440, 302, '255,178,102', 0.12, 'screen');
  softEllipse(ctx, 492, 262, 252, 208, '255,190,110', 0.06, 'screen');
  // Cooler, darker falloff toward the centre-bottom and the bottom corners.
  softEllipse(ctx, 640, 566, 540, 196, '13,17,35', 0.20);
  softEllipse(ctx, 0, 548, 330, 180, '12,16,32', 0.10);
  softEllipse(ctx, 1280, 548, 330, 180, '12,16,32', 0.10);
  softEllipse(ctx, 770, 6, 300, 120, '14,18,36', 0.08);
  const bottom = ctx.createLinearGradient(0, 360, 0, SCENE_BOTTOM);
  bottom.addColorStop(0, 'rgba(17,21,39,0)');
  bottom.addColorStop(1, 'rgba(17,21,39,0.15)');
  ctx.fillStyle = bottom;
  ctx.fillRect(0, 360, 1280, SCENE_BOTTOM - 360);
}

// v5 lighting pass, part 2 — figure-ground tempering, painted late in the
// scene (over the window and props, under the characters and all UI): the
// wall directly behind Wren's silhouette and behind each of the six hotspot
// name chips is lowered a step in luminance with a cool, desaturated dark,
// so the character and the chips sit forward of the wall a little more.
// Chip centres match ui.js paintHotspotMarkers: chipY = hotspot.y - 30,
// chip height 23, centred on the hotspot's horizontal centre.
function paintFigureGround(ctx) {
  // Behind Wren: she stands at x ~300 in every staged frame (silhouette
  // roughly x 205–425 once her payoff arm is out, y ~265–545).
  softEllipse(ctx, 312, 402, 122, 150, '25,29,47', 0.19);
  // Behind the six chips: Great Lamp, Oil Can, Flowerpot, Lamp Gears,
  // Rusty Hatch, Biscuit the Parrot.
  const chips = [
    [640, 47, 120, 30],
    [989, 73, 88, 28],
    [160, 263, 94, 28],
    [640, 361, 106, 28],
    [990, 443, 106, 28],
    [1153, 177, 120, 30],
  ];
  for (const [x, y, rx, ry] of chips) {
    softEllipse(ctx, x, y, rx, ry, '23,27,45', 0.15);
  }
}

// The great round window: harbor inside, stone ring and cross mullions over it.
function paintWindow(ctx, t) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(52, 42, 436, 300);
  ctx.clip();
  paintHarbor(ctx, t);
  ctx.restore();
  ctx.strokeStyle = '#20242f'; ctx.lineWidth = 14;
  ctx.strokeRect(52, 42, 436, 300);
  ctx.strokeStyle = '#59627333'; ctx.lineWidth = 2;
  ctx.strokeRect(60, 50, 420, 284);
  ctx.fillStyle = '#20242f';
  ctx.fillRect(262, 42, 10, 300);
  ctx.fillRect(52, 186, 436, 10);
  // The sill Wren's flowerpot stands on.
  ctx.fillStyle = '#4a3b2e';
  ctx.fillRect(38, 342, 464, 16);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(38, 356, 464, 5);
}

// The flowerpot on the sill: terracotta, a moth orchid, and — once Biscuit has
// told — a brass glint among the leaves where the key hides.
function paintFlowerpot(ctx, state, t) {
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  ctx.beginPath(); ctx.ellipse(160, 348, 52, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a34d2c';
  ctx.beginPath();
  ctx.moveTo(118, 306); ctx.lineTo(202, 306); ctx.lineTo(192, 344); ctx.lineTo(128, 344); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#bc5f36';
  ctx.fillRect(112, 296, 96, 14);
  ctx.strokeStyle = '#3f7a3a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(160, 300); ctx.quadraticCurveTo(138, 268, 118, 262); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(160, 300); ctx.quadraticCurveTo(168, 264, 196, 254); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(160, 300); ctx.quadraticCurveTo(160, 272, 158, 256); ctx.stroke();
  // Orchid blooms.
  for (const [bx, by] of [[118, 258], [197, 250], [158, 250]]) {
    ctx.fillStyle = '#e8a7c3';
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(bx + Math.cos(a) * 6, by + Math.sin(a) * 6, 5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#f6d365';
    ctx.beginPath(); ctx.arc(bx, by, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  // The hidden key glints only after Biscuit's hint, and only until taken.
  if (state.talkedToBiscuit && !state.hasKey) {
    const tw = 0.6 + 0.4 * Math.sin(t / 220);
    ctx.strokeStyle = `rgba(255,214,110,${tw})`;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(176, 292, 6, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(181, 297); ctx.lineTo(190, 306); ctx.stroke();
    ctx.fillStyle = `rgba(255,240,190,${tw})`;
    ctx.fillRect(148, 268, 3, 10); ctx.fillRect(143, 272, 13, 3);
  }
}

// The wall shelf and the copper oil can that stands on it (until taken).
function paintShelfAndOilCan(ctx, state) {
  ctx.fillStyle = '#4a3b2e';
  ctx.fillRect(838, 156, 190, 12);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(838, 168, 190, 5);
  ctx.fillStyle = '#3a2d22';
  ctx.beginPath(); ctx.moveTo(852, 168); ctx.lineTo(868, 168); ctx.lineTo(860, 190); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(998, 168); ctx.lineTo(1014, 168); ctx.lineTo(1006, 190); ctx.closePath(); ctx.fill();
  // Books, a jar and a spare wick box keep the shelf company; the oil can
  // stands at the shelf's right end, clear of the wall chart, so it reads
  // at a glance. Three quiet book spines lean at the shelf's left end.
  ctx.fillStyle = '#5d3a44'; ctx.fillRect(842, 122, 13, 34);
  ctx.fillStyle = '#39506b'; ctx.fillRect(857, 118, 13, 38);
  ctx.fillStyle = '#6b5a33'; ctx.fillRect(872, 124, 12, 32);
  ctx.fillStyle = 'rgba(255,235,190,0.5)';
  ctx.fillRect(842, 128, 13, 2); ctx.fillRect(857, 124, 13, 2); ctx.fillRect(872, 130, 12, 2);
  ctx.fillStyle = '#6d87a0';
  roundRect(ctx, 896, 116, 34, 40, 6); ctx.fill();
  ctx.fillStyle = '#8fa9c0';
  ctx.fillRect(896, 108, 34, 10);
  ctx.fillStyle = '#77572e';
  roundRect(ctx, 852, 128, 30, 28, 3); ctx.fill();
  if (!state.hasOil) paintOilCanProp(ctx, 958, 100);
}

// The oil can as a scene prop: copper body, long spout, handle.
export function paintOilCanProp(ctx, x, y) {
  ctx.fillStyle = '#b87333';
  roundRect(ctx, x, y + 22, 44, 34, 7); ctx.fill();
  ctx.fillStyle = '#d18a4a';
  roundRect(ctx, x + 4, y + 26, 36, 10, 5); ctx.fill();
  ctx.strokeStyle = '#8a5524'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + 40, y + 26); ctx.quadraticCurveTo(x + 62, y + 8, x + 66, y); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 12, y + 34, 12, Math.PI * 0.6, Math.PI * 1.7); ctx.stroke();
  ctx.fillStyle = '#8a5524';
  ctx.fillRect(x + 16, y + 14, 12, 9);
}

// One gear: a toothed wheel that turns slowly once oiled (and when lit).
function paintGear(ctx, cx, cy, r, teeth, angle, brass) {
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(angle);
  ctx.fillStyle = brass;
  for (let i = 0; i < teeth; i++) {
    ctx.save();
    ctx.rotate((i / teeth) * Math.PI * 2);
    ctx.fillRect(-5, -r - 7, 10, 14);
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  // Three dark spokes, so a turned gear visibly reads as turned.
  ctx.strokeStyle = 'rgba(30,26,16,0.55)'; ctx.lineWidth = 3.4;
  for (let s = 0; s < 3; s++) {
    ctx.save(); ctx.rotate((s / 3) * Math.PI * 2);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r * 0.92, 0); ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#2c3247';
  ctx.beginPath(); ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = brass;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// The lamp pedestal and its gear train; oil sheen once the gears are oiled.
function paintGears(ctx, state, t) {
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  ctx.beginPath(); ctx.ellipse(640, 482, 108, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#333a4e';
  roundRect(ctx, 540, 384, 200, 92, 8); ctx.fill();
  ctx.strokeStyle = '#1e2331'; ctx.lineWidth = 3;
  roundRect(ctx, 540, 384, 200, 92, 8); ctx.stroke();
  const spin = state.gearsOiled ? t / 900 : 0;
  paintGear(ctx, 592, 430, 30, 9, spin, '#a8874f');
  paintGear(ctx, 652, 418, 22, 8, -spin * 1.35, '#96793f');
  paintGear(ctx, 690, 448, 17, 7, spin * 1.7, '#a8874f');
  if (state.gearsOiled) {
    ctx.fillStyle = 'rgba(140,200,255,0.20)';
    roundRect(ctx, 546, 390, 188, 34, 8); ctx.fill();
  }
}

// The great lamp: brass housing, Fresnel lens rings, and — once lit — a warm
// core with a rotating beam that sweeps out over the room and the harbor.
function paintLamp(ctx, state, t) {
  // Pedestal column.
  ctx.fillStyle = '#3c4356';
  ctx.fillRect(606, 300, 68, 88);
  ctx.fillStyle = '#2c3247';
  ctx.fillRect(596, 292, 88, 12);

  if (state.beaconLit) {
    const beamAngle = -0.32 + Math.sin(t / 2600) * 0.5;
    const grad = ctx.createRadialGradient(640, 196, 10, 640, 196, 560);
    grad.addColorStop(0, 'rgba(255,224,150,0.55)');
    grad.addColorStop(0.45, 'rgba(255,205,110,0.22)');
    grad.addColorStop(1, 'rgba(255,224,150,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(60, 0, 1220, SCENE_BOTTOM);
    // A three-layer volumetric beam: a broad soft cone, a mid cone, and a
    // bright narrow core, each fading in several stops along its length.
    ctx.save();
    ctx.translate(640, 196); ctx.rotate(beamAngle);
    const layers = [
      { half: 118, stops: [[0, 0.30], [0.4, 0.16], [1, 0]] },
      { half: 86, stops: [[0, 0.55], [0.45, 0.28], [1, 0]] },
      { half: 40, stops: [[0, 0.85], [0.5, 0.42], [1, 0]] },
    ];
    for (const layer of layers) {
      const beam = ctx.createLinearGradient(0, 0, 640, 0);
      for (const [at, a] of layer.stops) beam.addColorStop(at, `rgba(255,232,170,${a})`);
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(640, -layer.half); ctx.lineTo(640, layer.half); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  // Housing: top cap, side posts, base ring.
  ctx.fillStyle = '#8a6d3b';
  ctx.beginPath();
  ctx.moveTo(566, 108); ctx.lineTo(714, 108); ctx.lineTo(688, 76); ctx.lineTo(592, 76); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a8874f';
  ctx.fillRect(560, 288, 160, 14);
  ctx.fillRect(566, 104, 12, 188);
  ctx.fillRect(702, 104, 12, 188);

  // The lens: concentric Fresnel rings over a core that glows when lit.
  const core = ctx.createRadialGradient(640, 196, 6, 640, 196, 74);
  if (state.beaconLit) {
    core.addColorStop(0, '#fff6d8');
    core.addColorStop(0.55, '#ffd76e');
    core.addColorStop(1, '#e08a2e');
  } else {
    core.addColorStop(0, '#5d6a80');
    core.addColorStop(0.6, '#46536a');
    core.addColorStop(1, '#333e55');
  }
  ctx.fillStyle = core;
  ctx.beginPath(); ctx.arc(640, 196, 72, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = state.beaconLit ? 'rgba(255,246,216,0.85)' : 'rgba(190,205,225,0.5)';
  ctx.lineWidth = 3;
  for (const r of [54, 38, 23]) {
    ctx.beginPath(); ctx.arc(640, 196, r, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = '#6d5626'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(640, 196, 74, 0, Math.PI * 2); ctx.stroke();

  // Cover frame only: one moth close to the lens carries a soft warm glow,
  // a quiet focal link between Wren's gaze and the Great Lamp she must light.
  if (state.shotMode === 'start') {
    const cueGlow = ctx.createRadialGradient(758, 128, 2, 758, 128, 34);
    cueGlow.addColorStop(0, 'rgba(255,226,150,0.55)');
    cueGlow.addColorStop(1, 'rgba(255,226,150,0)');
    ctx.fillStyle = cueGlow;
    ctx.fillRect(720, 90, 76, 76);
    ctx.fillStyle = '#ffe9b0';
    ctx.beginPath(); ctx.ellipse(758, 128, 6, 3.6, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(752, 124, 4.2, 2.4, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(764, 124, 4.2, 2.4, -0.5, 0, Math.PI * 2); ctx.fill();
  }

  // Moths circle the lamp either way — it is the Mothlight, after all.
  ctx.fillStyle = state.beaconLit ? '#ffe9b0' : '#c8cede';
  for (let i = 0; i < 3; i++) {
    const a = t / (700 + i * 260) + i * 2.1;
    const mx = 640 + Math.cos(a) * (96 + i * 14);
    const my = 196 + Math.sin(a * 1.3) * 54;
    ctx.beginPath();
    ctx.ellipse(mx, my, 5, 3, a, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.ellipse(mx - 5, my - 3, 3.4, 2, a, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.ellipse(mx + 5, my - 3, 3.4, 2, a, 0, Math.PI * 2); ctx.fill();
  }
}

// The rusty floor hatch: shut with a ring handle, or swung open on its hinge
// with a warm dark below and the glint of the lamp-room stores.
function paintHatch(ctx, state) {
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath(); ctx.ellipse(990, 536, 104, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(990, 502);
  // The pit, visible once open.
  ctx.fillStyle = '#14100c';
  roundRect(ctx, -92, -30, 184, 58, 8); ctx.fill();
  if (state.hatchOpen) {
    ctx.fillStyle = '#3d2c17';
    ctx.fillRect(-70, 6, 140, 8);
    ctx.fillStyle = '#c9963c';
    ctx.fillRect(-52, -8, 16, 14);
    ctx.fillRect(-24, -8, 16, 14);
    // The lid, swung back on its left hinge.
    ctx.save();
    ctx.translate(-92, 0); ctx.rotate(-1.92);
    ctx.fillStyle = '#6e5136';
    roundRect(ctx, 0, -30, 184, 58, 8); ctx.fill();
    ctx.strokeStyle = '#3f2d1c'; ctx.lineWidth = 3;
    roundRect(ctx, 0, -30, 184, 58, 8); ctx.stroke();
    ctx.restore();
  } else {
    ctx.fillStyle = '#77572e';
    roundRect(ctx, -92, -30, 184, 58, 8); ctx.fill();
    ctx.strokeStyle = '#453218'; ctx.lineWidth = 3;
    roundRect(ctx, -92, -30, 184, 58, 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-92, 0); ctx.lineTo(92, 0); ctx.stroke();
    // Rust patches and the iron ring handle.
    ctx.fillStyle = 'rgba(150,74,40,0.65)';
    ctx.beginPath(); ctx.arc(-52, -14, 10, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(38, 14, 13, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(66, -16, 7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2e2a26'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 2, 15, 0.15 * Math.PI, 0.95 * Math.PI); ctx.stroke();
    ctx.fillStyle = '#2e2a26';
    ctx.fillRect(-4, -14, 8, 8);
  }
  ctx.restore();
}

// Everything in the room, back to front. Characters are drawn by main.js
// between the room and the hatch so Wren stands in front of the window but
// the hatch stays readable at her feet level on the right.
// Floating dust motes drifting in the room's light, and the dusk falloff
// that darkens the room's edges so its centre holds the eye.
function paintAtmosphere(ctx, state, t) {
  ctx.fillStyle = 'rgba(255,238,200,0.5)';
  for (let i = 0; i < 14; i++) {
    const mx = 120 + ((i * 173) % 1040) + Math.sin(t / 1900 + i * 1.9) * 12;
    const my = 70 + ((i * 97) % 380) + Math.cos(t / 2400 + i * 2.6) * 9;
    const r = 1.1 + (i % 3) * 0.55;
    ctx.globalAlpha = state.beaconLit ? 0.75 : 0.4;
    ctx.beginPath(); ctx.arc(mx, my, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  const vig = ctx.createRadialGradient(640, 250, 260, 640, 270, 820);
  vig.addColorStop(0, 'rgba(5,8,18,0)');
  vig.addColorStop(0.72, 'rgba(5,8,18,0.14)');
  vig.addColorStop(1, 'rgba(5,8,18,0.40)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, 1280, SCENE_BOTTOM);
}

// One quiet foreground frame: a dark railing post and rope sagging across
// the bottom-right corner. It sits on bare floor, over no hotspot, chip,
// character or prop.
function paintForeground(ctx) {
  ctx.strokeStyle = 'rgba(10,10,14,0.88)'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(1196, 548); ctx.quadraticCurveTo(1236, 512, 1280, 500); ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(1212, 548); ctx.quadraticCurveTo(1244, 524, 1280, 516); ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.fillStyle = 'rgba(12,12,17,0.92)';
  ctx.fillRect(1262, 452, 18, 96);
  ctx.fillStyle = 'rgba(30,28,26,0.9)';
  ctx.beginPath(); ctx.arc(1271, 452, 11, 0, Math.PI * 2); ctx.fill();
}

export function paintScene(ctx, state, t) {
  paintRoom(ctx, state);
  paintWallLight(ctx);
  paintWindow(ctx, t);
  paintFlowerpot(ctx, state, t);
  paintShelfAndOilCan(ctx, state);
  // Cover frame only: the shelf's books and jar step back under the same
  // wall-colour wash as the chart (the oil can prop at x 958+ is untouched).
  if (state.shotMode === 'start') {
    ctx.fillStyle = 'rgba(47,55,76,0.24)';
    ctx.fillRect(838, 104, 100, 64);
  }
  paintGears(ctx, state, t);
  paintLamp(ctx, state, t);
  paintHatch(ctx, state);
  paintAtmosphere(ctx, state, t);
  paintFigureGround(ctx);
  paintForeground(ctx);
}

// ---- the colour script and grain pass ------------------------------------
// paintGrain is called by main.js immediately after the scene, before the
// characters, so Wren, Biscuit and every prop drawn later stay crisp;
// paintGrade runs after the characters but before any UI, so the dialogue
// bar, inventory and hotspot chips always stay ungraded on top.

// One flat wash over the scene area in a composite mode.
function gradeWash(ctx, mode, color, alpha) {
  ctx.save();
  ctx.globalCompositeOperation = mode;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1280, SCENE_BOTTOM);
  ctx.restore();
}

// A soft radial light pool (screen mode) centred at (x, y).
function gradePool(ctx, x, y, r, rgb, alpha) {
  const g = ctx.createRadialGradient(x, y, 4, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${alpha})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

// The dusk progression across the four staged frames: warm amber clarity
// at the start, a cooler room with a warm lantern pool for the talk, cool
// deepened walls with warm pools on Wren's key hand and the hatch for the
// payoff, and a deep indigo-violet base cut by the beam for the victory.
// In live play the same grades map to progress at reduced strength:
// start while exploring, talk while Biscuit speaks, payoff once the hatch
// is open, victory once the beacon is lit.
export function paintGrade(ctx, state) {
  let mode = state.shotMode;
  let strength = 1;
  if (!mode) {
    if (state.beaconLit) { mode = 'victory'; strength = 0.8; }
    else if (state.hatchOpen) { mode = 'payoff'; strength = 0.55; }
    else if (state.speaker === 'Biscuit') { mode = 'talk'; strength = 0.55; }
    else { mode = 'start'; strength = 0.4; }
  }
  if (mode === 'start') {
    gradeWash(ctx, 'multiply', '#f4bd72', 0.12 * strength);
    gradePool(ctx, 270, 190, 400, '255,190,110', 0.17 * strength);
    gradePool(ctx, 640, 196, 240, '255,205,120', 0.08 * strength);
  } else if (mode === 'talk') {
    gradeWash(ctx, 'multiply', '#93a9c8', 0.15 * strength);
    gradePool(ctx, 1068, 70, 210, '255,205,120', 0.24 * strength);
    gradePool(ctx, 1150, 280, 150, '255,190,110', 0.10 * strength);
  } else if (mode === 'payoff') {
    gradeWash(ctx, 'multiply', '#7486ad', 0.19 * strength);
    gradeWash(ctx, 'multiply', '#46536e', 0.08 * strength);
    // Warm pools on Wren's outstretched key hand and on the open hatch.
    gradePool(ctx, 432, 384, 130, '255,205,120', 0.26 * strength);
    gradePool(ctx, 990, 500, 180, '255,200,115', 0.27 * strength);
  } else if (mode === 'victory') {
    gradeWash(ctx, 'multiply', '#4b3f7d', 0.22 * strength);
    gradeWash(ctx, 'multiply', '#2c2a55', 0.10 * strength);
    gradePool(ctx, 640, 196, 340, '255,220,140', 0.20 * strength);
  }
}

// The grain tile: generated exactly once, a 128px tileable canvas of
// seeded speckle and short brush flecks, then composited as a pattern at
// very low alpha so the flat fills read as hand-painted.
let grainTile = null;
function makeGrainTile() {
  const tile = document.createElement('canvas');
  tile.width = 128; tile.height = 128;
  const g = tile.getContext('2d');
  let seed = 20261206;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 2600; i++) {
    const v = rnd();
    g.fillStyle = v > 0.5 ? 'rgba(255,244,220,0.5)' : 'rgba(8,10,18,0.5)';
    g.fillRect(Math.floor(rnd() * 128), Math.floor(rnd() * 128), 1.4, 1.4);
  }
  g.lineWidth = 1;
  for (let i = 0; i < 130; i++) {
    const x = rnd() * 128, y = rnd() * 128, a = rnd() * Math.PI;
    g.strokeStyle = rnd() > 0.5 ? 'rgba(255,244,220,0.28)' : 'rgba(8,10,18,0.28)';
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5);
    g.stroke();
  }
  return tile;
}

export function paintGrain(ctx) {
  if (!grainTile) grainTile = makeGrainTile();
  ctx.save();
  ctx.globalAlpha = 0.035;
  ctx.globalCompositeOperation = 'overlay';
  ctx.fillStyle = ctx.createPattern(grainTile, 'repeat');
  ctx.fillRect(0, 0, 1280, SCENE_BOTTOM);
  ctx.restore();
}
