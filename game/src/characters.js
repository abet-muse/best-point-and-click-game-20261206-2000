// characters.js — the two living things in the lamp room.
// Wren, the young apprentice keeper: big, warm and expressive, standing on the
// left third and facing inward toward the lamp. Biscuit, a scarlet parrot on
// his perch, who bobs, blinks and remembers what Wren has done.
//
// Architecture: pure painters — paintWren() and paintBiscuit() read state
// (pose, speaker, puzzle flags) and draw only; they never mutate the story.
// Wren's pose comes from state.wrenPose; Biscuit's beats (talking flutter,
// hatch-open alert, beacon-lit celebration) key off the same flags.

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Wren at floor position x (her boots stand at y = 520). She is drawn facing
// right, into the room: her gaze, nose and lantern all lead toward the lamp.
export function paintWren(ctx, x, t, state) {
  const bob = Math.sin(t / 620) * 2;
  // Pose from state, with a flag-derived fallback so any frame is distinct:
  // victory > payoff (hatch/gears just worked) > talk (Biscuit speaking) > idle.
  const pose = state.wrenPose
    || (state.beaconLit ? 'victory' : state.speaker === 'Biscuit' ? 'talk' : 'idle');
  const lean = pose === 'payoff' ? 14 : pose === 'talk' ? 5 : 0;
  const cx = x + lean;
  const ground = 520;
  ctx.save();
  ctx.translate(0, bob * 0.3);
  if (pose === 'payoff') { ctx.translate(0, 3); }

  // Soft shadow under her boots.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(cx, ground + 6, 56, 10, 0, 0, Math.PI * 2); ctx.fill();

  // Boots and trousers.
  ctx.fillStyle = '#3d3a52';
  ctx.fillRect(cx - 30, ground - 62, 22, 56);
  ctx.fillRect(cx + 10, ground - 62, 22, 56);
  ctx.fillStyle = '#241f1c';
  roundRect(ctx, cx - 36, ground - 10, 30, 10, 3); ctx.fill();
  roundRect(ctx, cx + 8, ground - 10, 30, 10, 3); ctx.fill();

  // Her amber keeper's coat, belted, with a warm skirt of a hem.
  const coat = ctx.createLinearGradient(cx - 52, ground - 190, cx + 52, ground - 60);
  coat.addColorStop(0, '#f09a3e');
  coat.addColorStop(1, '#cf6f24');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(cx - 34, ground - 196);
  ctx.lineTo(cx + 38, ground - 196);
  ctx.lineTo(cx + 52, ground - 58);
  ctx.lineTo(cx - 48, ground - 58);
  ctx.closePath(); ctx.fill();
  // Warm rim highlight down the coat's room-facing edge (dusk / lamp side).
  ctx.strokeStyle = 'rgba(255,214,130,0.75)'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(cx + 38, ground - 194); ctx.lineTo(cx + 51, ground - 60); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,236,180,0.35)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(cx + 34, ground - 190); ctx.lineTo(cx + 46, ground - 66); ctx.stroke();
  // Cover frame only: a richer ink-and-rim pass — a dark ink line down her
  // back and a brighter, wider rim down her room-facing edge — so she
  // lifts clean off the quieted wall behind her.
  if (state.shotMode === 'start') {
    ctx.strokeStyle = 'rgba(24,16,10,0.55)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - 34, ground - 194); ctx.lineTo(cx - 47, ground - 62); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,222,150,0.95)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(cx + 38, ground - 194); ctx.lineTo(cx + 51, ground - 60); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,200,0.8)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(cx + 30, ground - 188); ctx.lineTo(cx + 43, ground - 68); ctx.stroke();
  }
  ctx.fillStyle = '#7a4a1f';
  ctx.fillRect(cx - 42, ground - 128, 90, 12);
  ctx.fillStyle = '#ffd76e';
  ctx.fillRect(cx - 4, ground - 130, 16, 16);
  // Coat buttons and a pocket.
  ctx.fillStyle = '#5d3410';
  ctx.beginPath(); ctx.arc(cx + 16, ground - 168, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + 18, ground - 148, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(93,52,16,0.7)'; ctx.lineWidth = 2;
  ctx.strokeRect(cx - 34, ground - 104, 22, 18);

  // Arms, by pose: idle = both loose (far arm holds the lantern); talk = near
  // hand lifted a little, listening; payoff = near arm stretched forward
  // toward the hatch, brass key in hand; victory = near arm raised in cheer.
  ctx.strokeStyle = '#cf6f24'; ctx.lineWidth = 17; ctx.lineCap = 'round';
  if (pose === 'victory') {
    ctx.beginPath(); ctx.moveTo(cx + 34, ground - 186); ctx.quadraticCurveTo(cx + 66, ground - 196, cx + 72, ground - 246); ctx.stroke();
  } else if (pose === 'payoff') {
    ctx.beginPath(); ctx.moveTo(cx + 34, ground - 186); ctx.quadraticCurveTo(cx + 78, ground - 168, cx + 104, ground - 138); ctx.stroke();
  } else if (pose === 'talk') {
    ctx.beginPath(); ctx.moveTo(cx + 34, ground - 186); ctx.quadraticCurveTo(cx + 64, ground - 158, cx + 60, ground - 128); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(cx + 34, ground - 186); ctx.quadraticCurveTo(cx + 62, ground - 150, cx + 56, ground - 112); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(cx - 32, ground - 186); ctx.quadraticCurveTo(cx - 54, ground - 152, cx - 44, ground - 118); ctx.stroke();
  ctx.strokeStyle = '#f2b183'; ctx.lineWidth = 11;
  if (pose === 'victory') {
    ctx.beginPath(); ctx.moveTo(cx + 72, ground - 246); ctx.lineTo(cx + 74, ground - 258); ctx.stroke();
  } else if (pose === 'payoff') {
    ctx.beginPath(); ctx.moveTo(cx + 104, ground - 138); ctx.lineTo(cx + 114, ground - 132); ctx.stroke();
    // The brass key, held out toward the hatch.
    ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.arc(cx + 122, ground - 128, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 127, ground - 123); ctx.lineTo(cx + 140, ground - 110); ctx.stroke();
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(cx + 135, ground - 115); ctx.lineTo(cx + 141, ground - 121); ctx.stroke();
    ctx.strokeStyle = '#f2b183'; ctx.lineWidth = 11;
  } else if (pose === 'talk') {
    ctx.beginPath(); ctx.moveTo(cx + 60, ground - 128); ctx.lineTo(cx + 62, ground - 116); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(cx + 56, ground - 112); ctx.lineTo(cx + 58, ground - 100); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(cx - 44, ground - 118); ctx.lineTo(cx - 42, ground - 106); ctx.stroke();
  ctx.lineCap = 'butt';

  // The hand lantern, lit with a small warm flame even before the great lamp.
  // It rides whichever hand is free: the near hand in idle/talk, the far hand
  // when the near hand is raised (victory) or stretched out with the key.
  const lx = (pose === 'victory' || pose === 'payoff') ? cx - 42 : cx + 58;
  const ly = (pose === 'victory' || pose === 'payoff') ? ground - 106 : ground - 100;
  ctx.strokeStyle = '#2e2a26'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx, ly + 12); ctx.stroke();
  ctx.fillStyle = '#3a3f52';
  roundRect(ctx, lx - 14, ly + 12, 28, 36, 4); ctx.fill();
  const flame = ctx.createRadialGradient(lx, ly + 30, 2, lx, ly + 30, 15);
  flame.addColorStop(0, '#fff3c4');
  flame.addColorStop(1, 'rgba(240,154,62,0.15)');
  ctx.fillStyle = flame;
  ctx.beginPath(); ctx.arc(lx, ly + 30, 14, 0, Math.PI * 2); ctx.fill();

  // Her crimson scarf, trailing a little toward the room.
  ctx.fillStyle = '#c23b4e';
  ctx.beginPath();
  ctx.moveTo(cx - 26, ground - 200);
  ctx.lineTo(cx + 30, ground - 200);
  ctx.lineTo(cx + 34, ground - 182);
  ctx.lineTo(cx - 22, ground - 182);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 22, ground - 196);
  ctx.quadraticCurveTo(cx - 52, ground - 178, cx - 46, ground - 152);
  ctx.lineTo(cx - 28, ground - 156);
  ctx.quadraticCurveTo(cx - 30, ground - 176, cx - 14, ground - 184);
  ctx.closePath(); ctx.fill();

  // Head: warm skin, big eyes looking into the room. The head itself carries
  // the pose: talk tilts it curiously toward Biscuit, payoff dips it forward
  // with the lean, victory lifts it, idle holds it level and attentive.
  const hy = ground - 232 + bob - (pose === 'victory' ? 4 : 0);
  ctx.save();
  ctx.translate(cx + 2, ground - 204);
  ctx.rotate(pose === 'talk' ? 0.24 : pose === 'payoff' ? 0.10 : pose === 'victory' ? -0.06 : 0);
  ctx.translate(-(cx + 2), -(ground - 204));
  ctx.fillStyle = '#8a4a2b';
  ctx.beginPath(); ctx.arc(cx + 2, hy - 14, 34, 0, Math.PI * 2); ctx.fill(); // hair mass
  if (state.shotMode === 'start') {
    // Cover frame: a warm rim arc on the hair's room-facing side.
    ctx.strokeStyle = 'rgba(255,214,130,0.85)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx + 2, hy - 14, 33, -0.9, 0.7); ctx.stroke();
  }
  ctx.fillStyle = '#f2b183';
  ctx.beginPath(); ctx.arc(cx + 6, hy, 27, 0, Math.PI * 2); ctx.fill();      // face
  ctx.fillStyle = '#8a4a2b';
  ctx.beginPath(); ctx.arc(cx + 30, hy - 30, 11, 0, Math.PI * 2); ctx.fill(); // bun
  ctx.beginPath(); // fringe swept to one side
  ctx.moveTo(cx - 20, hy - 12);
  ctx.quadraticCurveTo(cx - 6, hy - 34, cx + 24, hy - 26);
  ctx.quadraticCurveTo(cx + 8, hy - 18, cx - 2, hy - 12);
  ctx.quadraticCurveTo(cx - 12, hy - 8, cx - 20, hy - 12);
  ctx.closePath(); ctx.fill();
  // Eyes: two big dark eyes with highlights, glancing right toward the lamp.
  for (const ex of [cx + 8, cx + 24]) {
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(ex, hy + 1, 5.6, 6.8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2b1c14';
    ctx.beginPath(); ctx.ellipse(ex + 1.6, hy + 1.6, 3.2, 4.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(ex + 2.6, hy - 0.6, 1.3, 0, Math.PI * 2); ctx.fill();
  }
  // Brows, nose, smile, blush.
  ctx.strokeStyle = '#7a3c1e'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(cx + 3, hy - 9); ctx.quadraticCurveTo(cx + 8, hy - 12, cx + 13, hy - 9); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 19, hy - 9); ctx.quadraticCurveTo(cx + 24, hy - 12, cx + 29, hy - 9); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 30, hy + 4); ctx.quadraticCurveTo(cx + 34, hy + 8, cx + 30, hy + 11); ctx.stroke();
  if (pose === 'victory') {
    // Open-mouth wonder: a small dark oval with a warm lower lip.
    ctx.fillStyle = '#7a2f22';
    ctx.beginPath(); ctx.ellipse(cx + 17, hy + 13, 5.6, 7.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c96a52';
    ctx.beginPath(); ctx.ellipse(cx + 17, hy + 17, 4.2, 2.8, 0, 0, Math.PI * 2); ctx.fill();
  } else if (pose === 'talk') {
    // A slightly wider, curious smile.
    ctx.strokeStyle = '#a34a28';
    ctx.beginPath(); ctx.arc(cx + 16, hy + 8, 9.6, 0.12 * Math.PI, 0.86 * Math.PI); ctx.stroke();
  } else {
    ctx.strokeStyle = '#a34a28';
    ctx.beginPath(); ctx.arc(cx + 16, hy + 10, 8, 0.15 * Math.PI, 0.8 * Math.PI); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(230,110,90,0.4)';
  ctx.beginPath(); ctx.ellipse(cx - 8, hy + 10, 6, 3.6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 30, hy + 13, 5, 3, 0, 0, Math.PI * 2); ctx.fill();

  ctx.restore(); // head tilt

  // A brass keeper's badge on her chest.
  ctx.fillStyle = '#ffd76e';
  ctx.beginPath(); ctx.arc(cx + 26, ground - 172, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b8862e';
  ctx.beginPath(); ctx.arc(cx + 26, ground - 172, 3, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
}

// Biscuit the parrot on his perch stand at the room's right edge. He bobs,
// and his speech bubble (when he is mid-line) is drawn by ui.js.
export function paintBiscuit(ctx, t, state) {
  const perchX = 1152;
  const perchY = 330;
  const bob = Math.sin(t / 480) * 3;
  const talking = state.speaker === 'Biscuit';
  // Wing flutter while he talks: a fast small rotation, frozen mid-flutter
  // at the staged render time.
  const flutter = talking ? Math.sin(t / 110) * 0.22 - 0.08 : 0;
  // Story beats: with the hatch open he leans in, crest up, eye wide, as if
  // he has just spotted the key; with the beacon lit he flares both wings
  // in celebration, catching the beam.
  const celebrate = state.beaconLit;
  const alert = !celebrate && state.hatchOpen;

  // Soft contact shadow pooling under the stand.
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath(); ctx.ellipse(perchX, 526, 62, 9, 0, 0, Math.PI * 2); ctx.fill();
  // The stand: a post, a crossbar perch, a little feed cup.
  ctx.fillStyle = '#4a3b2e';
  ctx.fillRect(perchX - 6, perchY, 12, 190);
  ctx.fillRect(perchX - 62, perchY - 8, 124, 12);
  ctx.fillRect(perchX - 44, 512, 88, 10);
  ctx.fillStyle = '#8a6d3b';
  roundRect(ctx, perchX + 30, perchY + 6, 26, 16, 4); ctx.fill();

  ctx.save();
  ctx.translate(perchX + (alert ? -7 : 0), perchY - 58 + bob + (alert ? 2 : 0));
  // Tail feathers, long and blue, behind the perch.
  ctx.fillStyle = '#2e6fb0';
  ctx.beginPath();
  ctx.moveTo(-6, 34); ctx.quadraticCurveTo(-26, 84, -18, 118); ctx.lineTo(-2, 116); ctx.quadraticCurveTo(-2, 76, 8, 40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3f8ac9';
  ctx.beginPath();
  ctx.moveTo(4, 36); ctx.quadraticCurveTo(-6, 80, 2, 108); ctx.lineTo(13, 104); ctx.quadraticCurveTo(10, 70, 14, 42); ctx.closePath(); ctx.fill();
  // Body: scarlet, round and proud.
  const body = ctx.createLinearGradient(-26, -30, 30, 50);
  body.addColorStop(0, '#e2483d');
  body.addColorStop(1, '#b02a30');
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.ellipse(0, 6, 27, 40, 0, 0, Math.PI * 2); ctx.fill();
  // Wing: deep blue with a yellow shoulder flash; it flutters while he talks.
  if (celebrate) {
    // The far wing, flared up behind the body and rimmed by the beam.
    ctx.save();
    ctx.translate(10, -16); ctx.rotate(2.15);
    ctx.fillStyle = '#27548f';
    ctx.beginPath(); ctx.ellipse(0, 14, 13, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,140,0.75)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(0, 14, 13, 26, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  ctx.save();
  ctx.translate(-2, -14); ctx.rotate(celebrate ? -1.02 : 0.25 + flutter); ctx.translate(2, 14);
  ctx.fillStyle = '#27548f';
  ctx.beginPath(); ctx.ellipse(-8, 12, 15, 27, 0, 0, Math.PI * 2); ctx.fill();
  if (celebrate) {
    // A warm beam-catch along the flared wing's leading edge.
    ctx.strokeStyle = 'rgba(255,220,140,0.85)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(-8, 12, 15, 27, 0, -2.4, -0.7); ctx.stroke();
  }
  ctx.fillStyle = '#f6c945';
  ctx.beginPath(); ctx.ellipse(-14, -8, 8, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Head and crest: in the dialogue state his head tilts, bright and pleased
  // with himself; otherwise it sits level.
  ctx.save();
  ctx.translate(6, -30); ctx.rotate(talking ? -0.27 : alert ? -0.18 : celebrate ? -0.1 : 0); ctx.translate(-6, 30);
  ctx.fillStyle = '#e2483d';
  ctx.beginPath(); ctx.arc(6, -38, 21, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#e2483d'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  if (alert || celebrate) {
    // Crest up: longer, higher feathers, plus a third spike between them.
    ctx.beginPath(); ctx.moveTo(-2, -56); ctx.quadraticCurveTo(-10, -78, -22, -82); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -58); ctx.quadraticCurveTo(8, -80, -2, -90); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(2, -58); ctx.quadraticCurveTo(-2, -76, -12, -86); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(-2, -56); ctx.quadraticCurveTo(-8, -72, -18, -74); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -58); ctx.quadraticCurveTo(6, -74, -2, -80); ctx.stroke();
  }
  ctx.lineCap = 'butt';
  // White face patch, eye, and the great curved beak. In the alert beat the
  // patch stretches and the eye opens wider — he has spotted the key.
  ctx.fillStyle = '#f7ead9';
  ctx.beginPath(); ctx.ellipse(14, -38, alert ? 12.5 : 11, alert ? 14.5 : 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#221a14';
  ctx.beginPath(); ctx.arc(13, -42, alert ? 4.7 : 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(14.4, -43.4, 1.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.moveTo(20, -46);
  ctx.quadraticCurveTo(38, -42, 34, -28);
  ctx.quadraticCurveTo(31, -19, 22, -24);
  ctx.quadraticCurveTo(26, -32, 20, -34);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d99a2b';
  ctx.beginPath();
  ctx.moveTo(21, -25); ctx.quadraticCurveTo(30, -22, 27, -15); ctx.quadraticCurveTo(22, -17, 20, -20); ctx.closePath(); ctx.fill();
  ctx.restore(); // head tilt
  // Feet gripping the perch.
  ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-8, 44); ctx.lineTo(-8, 56); ctx.moveTo(10, 44); ctx.lineTo(10, 56); ctx.stroke();
  ctx.restore();

  // Once Wren has the key, Biscuit wears a smug tilt: a tiny keeper's cap.
  if (state.hasKey) {
    ctx.save();
    ctx.translate(perchX + 4, perchY - 58 + bob - 62);
    ctx.rotate(-0.16);
    ctx.fillStyle = '#2e4a6b';
    roundRect(ctx, -16, -6, 34, 10, 4); ctx.fill();
    ctx.fillRect(-18, 2, 40, 4);
    ctx.fillStyle = '#ffd76e';
    ctx.beginPath(); ctx.arc(2, -1, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}
