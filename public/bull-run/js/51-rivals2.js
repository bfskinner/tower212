"use strict";
/* More rivals (all original designs) and the dispatcher that draws any rival. */
RIVAL.runner = function (e, tick) {
  const a = tick * 0.55 + e.ph, orange = '#f26a21', navy = '#0c2340', cream = '#fbe8c4';
  // long running legs
  [[a, 0], [a + Math.PI, 0]].forEach(l => {
    const fx = Math.sin(l[0]) * 8, fy = -1.5 - Math.max(0, Math.cos(l[0])) * 5;
    ctx.strokeStyle = C.ink; ctx.lineWidth = 3.6; ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(fx * 0.4 - 2, -6); ctx.lineTo(fx, fy); ctx.lineTo(fx + 4, fy); ctx.stroke();
    ctx.strokeStyle = '#f7c52c'; ctx.lineWidth = 1.8; ctx.stroke();
  });
  // tail fan
  [-0.5, -0.1, 0.3].forEach((r, i) => { ctx.save(); ctx.translate(-8, -16); ctx.rotate(r - 0.9 + Math.sin(a) * 0.08); ell(ctx, -8, 0, 9, 2.8); fs(ctx, i === 1 ? orange : navy, C.ink, 1.2); ctx.restore(); });
  ell(ctx, 0, -15, 11, 8.5, -0.15); fs(ctx, vgrad(ctx, -24, -7, ['#ff8a3c', orange]), C.ink, 1.6);
  ell(ctx, 3, -12, 6.5, 4.5, -0.1); fs(ctx, cream);
  ell(ctx, -2.5, -16.5, 7, 4.2, 0.35); fs(ctx, navy, C.ink, 1.3);
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-7, -16); ctx.lineTo(1, -14.5); ctx.stroke();
  // head with crest
  [[-0.9, 7], [-0.45, 8.5], [0, 7]].forEach(c => { ctx.save(); ctx.translate(7, -27); ctx.rotate(c[0] - 0.5); ell(ctx, 0, -c[1] / 2, 1.9, c[1] / 2); fs(ctx, navy, C.ink, 1.1); ctx.restore(); });
  circ(ctx, 8, -23, 6.8); fs(ctx, orange, C.ink, 1.6);
  poly(ctx, [[13.5, -24.5], [21, -22], [13.5, -20]]); fs(ctx, '#f7c52c', C.ink, 1.2);
  angryEye(9.5, -24, 2.6, -0.4);
};

RIVAL.cane = function (e, tick) {
  const gold = '#d9aa35', goldL = '#f4d06b', blue = '#1d4fb0', t = tick * 0.16 + e.ph;
  // sparks above warn that it cannot be stomped
  for (let i = 0; i < 3; i++) { const x = -10 + i * 10 + Math.sin(t * 2 + i) * 2, y = -43 - (i % 2) * 3 + Math.cos(t * 3 + i) * 1.5; poly(ctx, [[x, y - 5], [x + 2.5, y - 1], [x + 0.8, y - 1], [x + 2, y + 4], [x - 2.5, y - 0.5], [x - 0.6, y - 0.5]]); fs(ctx, '#fff3a6', C.ink, 0.9); }
  // stacked bands that sway like a funnel
  for (let i = 0; i < 6; i++) {
    const y = -5 - i * 6.6, rx = 5 + i * 2.6, off = Math.sin(t + i * 0.8) * (5 - i * 0.6);
    ell(ctx, off, y, rx, 4.6); fs(ctx, vgrad(ctx, y - 4.6, y + 4.6, [i % 2 ? goldL : gold, i % 2 ? gold : '#a97a1c']), C.ink, 1.4);
    ctx.strokeStyle = blue; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(off, y - 0.4, rx * 0.7, 2.1, 0, 0.3 + t % TAU, 1.9 + t % TAU); ctx.stroke();
  }
  const ox = Math.sin(t + 4 * 0.8) * 2.6;
  angryEye(ox - 5.5, -32.5, 2.9, 0.45); angryEye(ox + 5.5, -32.5, 2.9, -0.45);
  for (let i = 0; i < 4; i++) { const a = t * 1.7 + i * 1.6; circ(ctx, Math.cos(a) * (13 + i * 2), -8 - i * 8 + Math.sin(a) * 2, 1.5); fs(ctx, i % 2 ? '#c9d2d8' : '#8a6a45'); }
};

RIVAL.knight = function (e, tick) {
  const s = Math.sin(tick * (e.hp < 2 ? 0.45 : 0.18) + e.ph), dark = '#2f323a', steel = '#4a4f5a', gold = '#e9b93a';
  feet(s, '#1c1e23', 6);
  rrect(ctx, -10.5, -18, 21, 15, 5); fs(ctx, vgrad(ctx, -18, -3, [steel, dark]), C.ink, 1.6);
  ctx.fillStyle = gold; ctx.fillRect(-10, -9, 20, 2.2); ctx.fillRect(-1.1, -18, 2.2, 9);
  if (e.hp >= 2) {
    // plume and closed helmet
    ctx.beginPath(); ctx.moveTo(-2, -31); ctx.quadraticCurveTo(-12, -42 + s, -15, -30); ctx.quadraticCurveTo(-9, -33, -5, -28); ctx.closePath(); fs(ctx, gold, C.ink, 1.4);
    rrect(ctx, -10, -32, 20, 17, 8); fs(ctx, vgrad(ctx, -32, -15, ['#5c626e', dark]), C.ink, 1.6);
    rrect(ctx, -3, -25, 12, 5.2, 2); fs(ctx, '#0d0e11', gold, 1.2);
    circ(ctx, 1, -22.4, 1.4); fs(ctx, '#ffe066'); circ(ctx, 6, -22.4, 1.4); fs(ctx, '#ffe066');
    ctx.strokeStyle = gold; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(-10, -18.5); ctx.lineTo(10, -18.5); ctx.stroke();
    ell(ctx, -4, -28.5, 3.6, 1.6, -0.4); fs(ctx, 'rgba(255,255,255,.35)');
  } else {
    // helmet knocked off: a startled squire underneath
    circ(ctx, 0, -23.5, 8.8); fs(ctx, '#e9b98c', C.ink, 1.6);
    ctx.beginPath(); ctx.arc(0, -24.5, 8.8, Math.PI * 1.05, Math.PI * 1.95); ctx.quadraticCurveTo(3, -29, -1, -27.5); ctx.quadraticCurveTo(-5, -30, -8.6, -25.5); ctx.closePath(); fs(ctx, '#3a2a22', C.ink, 1.2);
    [-0.5, 5.5].forEach(x => { circ(ctx, x, -23, 2.6); fs(ctx, '#fff', C.ink, 1.1); circ(ctx, x + 0.6, -23, 1.1); fs(ctx, '#1b120c'); });
    ell(ctx, 2.8, -17.8, 2, 1.6); fs(ctx, '#7a2b22', C.ink, 1);
    ctx.fillStyle = '#9fd8ff'; poly(ctx, [[-8.5, -29 + s], [-7, -25.5 + s], [-10, -25.5 + s]]); ctx.fill();
  }
  // shield
  ctx.beginPath(); ctx.moveTo(6, -16.5); ctx.lineTo(15.5, -16.5); ctx.lineTo(15.5, -9); ctx.quadraticCurveTo(15, -4.5, 10.8, -2.5); ctx.quadraticCurveTo(6.5, -4.5, 6, -9); ctx.closePath(); fs(ctx, gold, C.ink, 1.5);
  poly(ctx, [[7.6, -12], [10.8, -9], [14, -12], [14, -9.2], [10.8, -6.2], [7.6, -9.2]]); fs(ctx, dark);
};

RIVAL.goat = function (e, tick) {
  const fast = e.st === 'charge', a = tick * (fast ? 0.7 : 0.2) + e.ph, white = '#f4f1e8', navy = '#0f2a66', gold = '#e9b93a', wind = e.st === 'windup';
  const dip = fast || wind ? 4 : 0;
  [[-10, a], [-5, a + Math.PI], [6, a + Math.PI * 0.5], [11, a + Math.PI * 1.5]].forEach((l, i) => {
    const sw = Math.sin(l[1]) * (fast ? 5 : 2.5) * (wind && i > 1 ? 2 : 1);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(l[0], -10); ctx.lineTo(l[0] + sw, -1.5); ctx.stroke();
    ctx.strokeStyle = white; ctx.lineWidth = 2.6; ctx.stroke(); rrect(ctx, l[0] + sw - 2.4, -3, 4.8, 3, 1); fs(ctx, '#3a3330');
  });
  poly(ctx, [[-14, -19], [-19, -22], [-15, -15]]); fs(ctx, white, C.ink, 1.3);
  rrect(ctx, -15, -22, 27, 14, 6.5); fs(ctx, vgrad(ctx, -22, -8, ['#ffffff', '#d9d4c5']), C.ink, 1.6);
  ctx.beginPath(); ctx.moveTo(-10, -22.5); ctx.lineTo(6, -22.5); ctx.lineTo(7.5, -11); ctx.lineTo(-11.5, -11); ctx.closePath(); fs(ctx, navy, C.ink, 1.4);
  ctx.fillStyle = gold; ctx.fillRect(-11.2, -13.6, 18.4, 2); starPath(ctx, -2, -17.5, 3, 1.3); ctx.fill();
  // head, lowered when charging
  ctx.save(); ctx.translate(11, -22 + dip); ctx.rotate(dip ? 0.45 : 0);
  ctx.beginPath(); ctx.moveTo(-1, -6); ctx.quadraticCurveTo(-9, -15, -13, -7); ctx.quadraticCurveTo(-8, -10, -4.5, -3.5); ctx.closePath(); fs(ctx, '#cdb98a', C.ink, 1.4);
  rrect(ctx, -5, -7.5, 13.5, 11, 4.5); fs(ctx, white, C.ink, 1.6);
  ell(ctx, -5.5, -3.5, 3.6, 1.8, 0.5); fs(ctx, white, C.ink, 1.2);
  ell(ctx, 6.6, 0.2, 1.1, 0.8); fs(ctx, '#3a3330');
  poly(ctx, [[1, 3.4], [5, 3.4], [2.6, 9.5]]); fs(ctx, '#d9d4c5', C.ink, 1.2);
  angryEye(2.2, -3.3, 2.3, -0.45);
  ctx.restore();
  if (wind) { ctx.fillStyle = '#ffe066'; ctx.font = '900 13px "Arial Black", sans-serif'; ctx.textAlign = 'center'; ctx.save(); ctx.scale(e.dir, 1); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.strokeText('!', 0, -36); ctx.fillText('!', 0, -36); ctx.restore(); }
  if (fast) { ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.6; ctx.beginPath(); for (let i = 0; i < 3; i++) { ctx.moveTo(-20 - i * 3, -20 + i * 6); ctx.lineTo(-32 - i * 3, -20 + i * 6); } ctx.stroke(); }
};

/* 3D rivals: rendered in Blender by tools/make_rivals.py, 8 frames per row, 128px cells. size = drawn size in game pixels. */
const RIVALIMG = new Image(); RIVALIMG.src = 'assets/rival-sheet.png?v=11';
const RIVAL3D = {
  tiger: { row: 0, size: 56, rate: 0.22 }, owl: { row: 1, size: 64, rate: 0.35 }, owl2: { row: 2, size: 64, rate: 0.35 }, owl3: { row: 3, size: 64, rate: 0.35 },
  pirate: { row: 4, size: 53, rate: 0.2, hop: true }, wave: { row: 5, size: 62, rate: 0.12 }, runner: { row: 6, size: 50, rate: 0.55 },
  knight: { row: 7, size: 58, rate: 0.18, hurtRow: 8 }, goat: { row: 9, size: 53, rate: 0.2, chargeRow: 10 }, cane: { row: 11, size: 79, rate: 0.16 },
  husky: { row: 12, size: 48, rate: 0.24 }, bulldog: { row: 13, size: 46, rate: 0.2 }, bronco: { row: 14, size: 48, rate: 0.2, chargeRow: 15 },
  cardinal: { row: 16, size: 60, rate: 0.35 }, eagle: { row: 17, size: 62, rate: 0.3 }, dragon: { row: 18, size: 58, rate: 0.3 },
  rattler: { row: 19, size: 50, rate: 0.2 }, miner: { row: 20, size: 50, rate: 0.2, hop: true }, chomper: { row: 21, size: 84, rate: 0.16 },
  fish: { row: 22, size: 52, rate: 0.3 }, bat: { row: 23, size: 54, rate: 0.4 }
};
RIVAL.blob = function (e) { ell(ctx, 0, -e.h / 2, e.w / 2, e.h / 2); fs(ctx, '#7a4fb0', C.ink, 1.6); angryEye(3, -e.h * 0.6, 3, -0.4); };
function drawRival3D(e, tick) {
  const r = RIVAL3D[e.t];
  if (!r || !RIVALIMG.complete || RIVALIMG.naturalHeight < (r.row + 1) * 128) return false;
  let row = r.row, rate = r.rate, n = 8, fr = -1;
  if (r.hurtRow && e.hp < 2) { row = r.hurtRow; rate = 0.45; }
  if (r.chargeRow && e.st === 'charge') { row = r.chargeRow; rate = 0.7; n = 6; }
  if (r.chargeRow && e.st === 'windup') { row = r.chargeRow; fr = 6 + (Math.floor(tick / 6) % 2); }
  if (r.hop && !e.grounded) { fr = 2; ctx.scale(1.06, 0.94); }
  if (fr < 0) { const u = (tick * rate + e.ph) / TAU; fr = Math.floor((u - Math.floor(u)) * n); }
  const S = r.size;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(RIVALIMG, fr * 128, row * 128, 128, 128, -S / 2, -S * 0.92 + 1, S, S);
  if (e.t === 'cane') { // sparks above warn that it cannot be stomped
    const t = tick * 0.16 + e.ph;
    for (let i = 0; i < 3; i++) { const x = -10 + i * 10 + Math.sin(t * 2 + i) * 2, y = -45 - (i % 2) * 3 + Math.cos(t * 3 + i) * 1.5; poly(ctx, [[x, y - 5], [x + 2.5, y - 1], [x + 0.8, y - 1], [x + 2, y + 4], [x - 2.5, y - 0.5], [x - 0.6, y - 0.5]]); fs(ctx, '#fff3a6', C.ink, 0.9); }
  }
  if (r.chargeRow && e.st === 'windup') { ctx.fillStyle = '#ffe066'; ctx.font = '900 13px "Arial Black", sans-serif'; ctx.textAlign = 'center'; ctx.save(); ctx.scale(e.dir, 1); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.strokeText('!', 0, -38); ctx.fillText('!', 0, -38); ctx.restore(); }
  if (r.chargeRow && e.st === 'charge') { ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.6; ctx.beginPath(); for (let i = 0; i < 3; i++) { ctx.moveTo(-20 - i * 3, -20 + i * 6); ctx.lineTo(-32 - i * 3, -20 + i * 6); } ctx.stroke(); }
  return true;
}

function drawRival(e, tick) {
  const f = FOES[e.t], fly = f.kind === 'fly';
  if (e.t === 'chomper') { if (!e.dead && !(e.k > 0)) return; if (!e.dead) { ctx.save(); ctx.beginPath(); ctx.rect(e.x - 40, e.baseY - 120, e.w + 80, 120); ctx.clip(); drawRivalBody(e, tick, f, fly); ctx.restore(); return; } }
  drawRivalBody(e, tick, f, fly);
}
function drawRivalBody(e, tick, f, fly) {
  ctx.save(); ctx.translate(e.x + e.w / 2, e.y + e.h); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (e.dead) {
    const k = e.dead.t / e.dead.max;
    if (e.dead.mode === 'squash') { ctx.globalAlpha = Math.min(1, k * 3); ctx.scale(1.35, 0.22); }
    else { ctx.translate(0, -e.h / 2); ctx.rotate(Math.PI); ctx.translate(0, e.h / 2); ctx.globalAlpha = Math.min(1, k * 2.5); }
  } else if (!fly && e.t !== 'chomper') { ell(ctx, 0, 0.5, e.w * 0.45, 3); fs(ctx, 'rgba(0,0,0,.2)'); }
  if (e.hitT > 0) ctx.translate(Math.sin(tick * 2) * 2, 0);
  ctx.scale(e.dir || 1, 1);
  const tk = e.dead ? 0 : tick;
  if (!drawRival3D(e, tk)) { if (fly && f.pal) RIVAL.owl(e, tk, f.pal); else (RIVAL[e.t] || RIVAL.blob)(e, tk); }
  ctx.restore();
}
