"use strict";
/* The hero: an upright cartoon bull, grey fur, cream horns, green number 1 jersey. Hitbox 24x40, drawn from the feet up. */
const HERO = { fur: '#b4b7bc', furD: '#8a8d93', furL: '#d3d5d9', muzzle: '#c6c8cc', horn: '#fff6dc', hornD: '#d8b45a', kit: '#0f8f66', kitD: C.green, short: '#ffffff', band: '#ecd98f', shoe: '#ffffff' };

function limb(x0, y0, x1, y1, w, col) {
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
  ctx.strokeStyle = C.ink; ctx.lineWidth = w + 3; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
}
function limb2(x0, y0, mx, my, x1, y1, w, col) { // a limb with a bend
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1);
  ctx.strokeStyle = C.ink; ctx.lineWidth = w + 3; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
}
function shoe(x, y, tilt) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt || 0);
  rrect(ctx, -4.5, -3.6, 12.5, 7, 3.2); fs(ctx, HERO.shoe, C.ink, 1.5);
  ctx.fillStyle = HERO.kitD; ctx.fillRect(-0.5, -2.6, 2.4, 3.4); ctx.fillStyle = '#c9d2d8'; ctx.fillRect(-3.8, 1.5, 11, 1.4);
  ctx.restore();
}

function drawHeroVector(p, tick, mode) {
  const run = p.onGround && Math.abs(p.vx) > 0.4, air = !p.onGround, a = p.anim || 0, dead = mode === 'dead', win = mode === 'win';
  const cx = p.x + p.w / 2, by = p.y + p.h;
  ctx.save(); ctx.translate(cx, by); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (!dead && !air) { ell(ctx, 0, 0.5, 12, 3); fs(ctx, 'rgba(0,0,0,.22)'); }
  ctx.scale(p.face || 1, 1);
  if (dead) { ctx.translate(0, -20); ctx.rotate(tick * 0.25); ctx.translate(0, 20); }
  const sq = p.squash || 0; ctx.scale(1 + sq * 0.5, 1 - sq);            // squash on landing, stretch on take-off
  if (p.stampede > 0) { ctx.shadowColor = '#ffd84a'; ctx.shadowBlur = 14; }
  const bob = run ? Math.abs(Math.sin(a)) * 1.6 : air ? 0 : Math.sin(tick * 0.07) * 0.5;
  const leanA = run ? 0.1 + Math.min(0.1, Math.abs(p.vx) * 0.015) : air ? (p.vy < 0 ? -0.06 : 0.1) : 0;
  ctx.translate(0, -bob); ctx.rotate(leanA);

  // --- legs ---
  let f1x, f1y, f2x, f2y, t1 = 0, t2 = 0;                               // front foot, back foot
  if (air) { if (p.vy < 0) { f1x = 8; f1y = -8; f2x = -7; f2y = -5; t1 = -0.35; t2 = 0.5; } else { f1x = 7; f1y = -3; f2x = -6; f2y = -6; t1 = 0.25; t2 = 0.6; } }
  else if (run) { f1x = 2 + Math.sin(a) * 8; f1y = -3 - Math.max(0, Math.cos(a)) * 5; f2x = -2 - Math.sin(a) * 8; f2y = -3 - Math.max(0, -Math.cos(a)) * 5; t1 = -Math.cos(a) * 0.3; t2 = Math.cos(a) * 0.3; }
  else { f1x = 4; f1y = -3; f2x = -4; f2y = -3; }
  if (win) { f1x = 5; f2x = -5; f1y = f2y = -3; }
  limb2(-3, -14, f2x * 0.5 - 4, (f2y - 14) / 2, f2x, f2y - 1, 5, HERO.furD); shoe(f2x, f2y, t2);
  // tail
  const tw = Math.sin(tick * 0.15 + a) * 3;
  ctx.beginPath(); ctx.moveTo(-8, -17); ctx.quadraticCurveTo(-17, -20 + tw, -16, -9 + tw); ctx.strokeStyle = C.ink; ctx.lineWidth = 4.4; ctx.stroke(); ctx.strokeStyle = HERO.fur; ctx.lineWidth = 2.2; ctx.stroke();
  ell(ctx, -16, -8 + tw, 2.8, 3.8, 0.3); fs(ctx, '#6c6f75', C.ink, 1.2);
  // back arm
  let h1x, h1y, h2x, h2y;                                               // front hand, back hand
  if (win) { h1x = 9; h1y = -44 + Math.sin(tick * 0.3) * 3; h2x = -10; h2y = -19; }
  else if (p.throwT > 0) { h1x = 15; h1y = -25; h2x = -9; h2y = -21; }
  else if (air) { h1x = 11; h1y = p.vy < 0 ? -37 : -30; h2x = -11; h2y = p.vy < 0 ? -19 : -29; }
  else if (run) { h1x = 3 - Math.sin(a) * 9; h1y = -18 - Math.abs(Math.sin(a)) * 3; h2x = -3 + Math.sin(a) * 9; h2y = -18 - Math.abs(Math.sin(a)) * 3; }
  else { h1x = 9; h1y = -16; h2x = -9; h2y = -16; }
  if (p.football && !win && !dead && !(p.throwT > 0)) { h1x = 9.5; h1y = -20; }      // the ball arm stays tucked
  limb2(-5, -26, (h2x - 5) / 2 - 3, (h2y - 26) / 2 + 1, h2x, h2y, 4.6, HERO.furD);
  circ(ctx, h2x, h2y, 3.3); fs(ctx, HERO.furD, C.ink, 1.4);
  limb2(3, -14, f1x * 0.5 + 4, (f1y - 14) / 2, f1x, f1y - 1, 5, HERO.fur); shoe(f1x, f1y, t1);
  // shorts and jersey
  rrect(ctx, -8, -19, 16, 8.5, 3); fs(ctx, HERO.short, C.ink, 1.5);
  rrect(ctx, -9, -31, 18, 15, 5.5); fs(ctx, vgrad(ctx, -31, -16, [HERO.kit, HERO.kitD]), C.ink, 1.6);
  ctx.fillStyle = C.brgold; ctx.fillRect(-8.2, -20, 16.4, 2.2);                                   // hem stripe
  ctx.save(); ctx.translate(-0.5, -20.6); ctx.scale(p.face || 1, 1); ctx.font = '900 10px Arial Black, Arial, sans-serif'; ctx.textAlign = 'center';   // white number 1, never mirrored
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(0,50,34,.9)'; ctx.strokeText('1', 0, 0); ctx.fillStyle = '#fff'; ctx.fillText('1', 0, 0); ctx.restore();
  rrect(ctx, -8.3, -30.2, 4.6, 13.6, [4.5, 0, 0, 4.5]); fs(ctx, 'rgba(0,0,0,.16)');                 // shaded back of the jersey
  poly(ctx, [[-2.5, -31], [5, -31], [1.3, -27.2]]); fs(ctx, HERO.furL, '#fff', 1.3);             // V collar
  ctx.fillStyle = HERO.kitD; ctx.fillRect(4.6, -18.4, 2, 6.6);                                     // shorts stripe
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(6.6, -29); ctx.quadraticCurveTo(8, -24, 7.4, -19); ctx.stroke();
  // --- head ---
  ctx.save(); ctx.translate(1.5, -38); ctx.rotate(-leanA * 0.6 + (win ? -0.08 : 0));
  // back horn, ear
  ctx.beginPath(); ctx.moveTo(-9.5, -4); ctx.quadraticCurveTo(-20, -5, -17, -17.5); ctx.quadraticCurveTo(-12, -9.5, -4, -9.5); ctx.closePath(); fs(ctx, vgrad(ctx, -18, -4, [HERO.horn, HERO.hornD]), C.ink, 1.5);
  ctx.beginPath(); ctx.moveTo(-9.5, -1); ctx.quadraticCurveTo(-16.5, -2.5, -15, 3); ctx.quadraticCurveTo(-12, 4.5, -9, 3.5); ctx.closePath(); fs(ctx, HERO.furD, C.ink, 1.4);
  // skull
  rrect(ctx, -11, -10, 22.5, 20, 9); fs(ctx, vgrad(ctx, -10, 10, [HERO.furL, HERO.fur]), C.ink, 1.6);
  ell(ctx, -4.5, 3.5, 4.5, 3, 0.2); fs(ctx, 'rgba(255,255,255,.14)');
  // hair tuft
  ctx.beginPath(); ctx.moveTo(-4, -9.6); ctx.quadraticCurveTo(-1.5, -13, 1.5, -10.4); ctx.quadraticCurveTo(3.5, -12.6, 5.5, -9.6); ctx.closePath(); fs(ctx, HERO.furL, C.ink, 1.3);
  // front horn
  ctx.beginPath(); ctx.moveTo(10, -4.5); ctx.quadraticCurveTo(20.5, -5, 17.5, -17.5); ctx.quadraticCurveTo(12.5, -9.5, 5, -9.5); ctx.closePath(); fs(ctx, vgrad(ctx, -18, -4, [HERO.horn, HERO.hornD]), C.ink, 1.5);
  ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(13.5, -7.5); ctx.quadraticCurveTo(16.5, -9, 16.6, -13.5); ctx.stroke();
  // muzzle
  rrect(ctx, 1.5, -2.2, 15.5, 11.8, 5.6); fs(ctx, vgrad(ctx, -2, 10, [HERO.furL, HERO.muzzle]), C.ink, 1.5);   // big square muzzle
  ell(ctx, 9.8, 1.4, 1.7, 1.3, -0.25); fs(ctx, '#26272b'); ell(ctx, 14.2, 1.4, 1.5, 1.2, 0.25); fs(ctx, '#26272b');
  ctx.strokeStyle = C.ink; ctx.lineWidth = 1.3; ctx.beginPath();
  if (dead) { ctx.arc(10.5, 7.6, 2.4, Math.PI * 1.1, Math.PI * 1.9); }
  else if (win || p.stampede > 0) { ctx.moveTo(6.5, 5); ctx.quadraticCurveTo(10.5, 9.5, 14.5, 5); ctx.closePath(); ctx.fillStyle = '#7a2b22'; ctx.fill(); }
  else { ctx.moveTo(5.5, 6.8); ctx.quadraticCurveTo(10.5, 4.6, 15, 6.4); }   // set jaw
  ctx.stroke();
  // eye
  if (dead) { ctx.lineWidth = 1.7; ctx.beginPath(); ctx.moveTo(1, -6.5); ctx.lineTo(6, -1.5); ctx.moveTo(6, -6.5); ctx.lineTo(1, -1.5); ctx.stroke(); }
  else {
    ell(ctx, 3.8, -4, 3.5, 4.2); fs(ctx, '#fff', C.ink, 1.3);
    const blink = (tick % 190) < 6;
    if (blink) { ctx.fillStyle = HERO.fur; ctx.fillRect(0, -8.6, 7.6, 6.5); ctx.beginPath(); ctx.moveTo(0.5, -2.6); ctx.lineTo(7, -2.6); ctx.stroke(); }
    else { ell(ctx, 4.9, -3.6, 1.9, 2.5); fs(ctx, '#1b120c'); circ(ctx, 5.5, -4.6, 0.8); fs(ctx, '#fff'); }
    ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(-0.8, win ? -8.6 : -9.6); ctx.lineTo(7.8, win ? -8.8 : -6.4); ctx.stroke();   // heavy brow
  }
  ctx.restore();
  // front arm: hand (gripping the football when carrying one), then the jersey sleeve
  const carry = p.football && !dead && !win && !(p.throwT > 0);
  limb2(5, -27, (h1x + 5) / 2 + 3, (h1y - 27) / 2 + (win || air ? -1 : 2), h1x, h1y, 4.8, HERO.fur);
  { const wmx = (h1x + 5) / 2 + 3, wmy = (h1y - 27) / 2 + (win || air ? -1 : 2);   // gold wristband
    limb(h1x - (h1x - wmx) * 0.5, h1y - (h1y - wmy) * 0.5, h1x - (h1x - wmx) * 0.34, h1y - (h1y - wmy) * 0.34, 4.6, HERO.band); }
  if (carry) { ctx.save(); ctx.translate(h1x + 3.6, h1y - 0.6); ctx.rotate(0.3); ctx.scale(0.58, 0.58); ICON.football(ctx); ctx.restore(); }
  circ(ctx, h1x, h1y, 3.8); fs(ctx, HERO.furL, C.ink, 1.4);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 1; ctx.beginPath();
  if (carry) { for (let i = -1; i <= 1; i++) { ctx.moveTo(h1x + 0.8, h1y + i * 2); ctx.lineTo(h1x + 4.2, h1y + i * 2 - 0.6); } }   // fingers wrap the ball
  else { ctx.moveTo(h1x + 0.6, h1y - 1.4); ctx.lineTo(h1x + 2.6, h1y - 1.4); ctx.moveTo(h1x + 0.9, h1y + 0.8); ctx.lineTo(h1x + 2.6, h1y + 0.8); }
  ctx.stroke();
  { const mx = (h1x + 5) / 2 + 3, my = (h1y - 27) / 2 + (win || air ? -1 : 2), sx = 5 + (mx - 5) * 0.55, sy = -27 + (my + 27) * 0.55;   // short sleeve over the upper arm
    limb(5, -27.4, sx, sy, 5.4, HERO.kit); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(sx, sy, 2.7, 0, TAU); ctx.stroke(); }
  if (p.hooves && !dead) { [[f1x, f1y], [f2x, f2y]].forEach(q => { ctx.beginPath(); ctx.moveTo(q[0] - 4, q[1] - 2); ctx.quadraticCurveTo(q[0] - 11, q[1] - 9, q[0] - 6.5, q[1] - 2.5); fs(ctx, '#fffdf2', C.ink, 1); }); }
  ctx.restore();
  if (p.shield && !dead) {                                // three small shields circle the hero
    ell(ctx, cx, by + 1, 17, 4.5); fs(ctx, null, 'rgba(90,235,170,.8)', 2);
    for (let i = 0; i < 3; i++) { const a = tick * 0.07 + i * TAU / 3, back = Math.sin(a) < 0; ctx.globalAlpha = back ? 0.4 : 1; drawIcon('shield', cx + Math.cos(a) * 22, by - 21 + Math.sin(a) * 6, back ? 0.42 : 0.54); }
    ctx.globalAlpha = 1;
  }
}

/* The 3D hero: poses rendered in Blender (tools/make_hero.py) and tiled with ffmpeg into a 7x4 sheet of 192px cells.
   Frames: 0-1 idle, 2-9 run, 10 jump, 11 fall, 12 throw, 13-14 win, 15 knocked out, then idle/run/jump/fall again carrying the ball. */
const HEROIMG = new Image(); HEROIMG.src = 'assets/hero-sheet.png?v=11';
function drawHero(p, tick, mode) {
  if (!HEROIMG.complete || !HEROIMG.naturalWidth) return drawHeroVector(p, tick, mode);
  const dead = mode === 'dead', win = mode === 'win', air = !p.onGround, run = p.onGround && Math.abs(p.vx) > 0.4;
  const carry = p.football && !dead && !win && !(p.throwT > 0);
  let f;
  if (dead) f = 15; else if (win) f = 13 + (Math.floor(tick / 12) % 2); else if (p.throwT > 0) f = 12;
  else if (air) f = (p.vy < 0 ? 10 : 11) + (carry ? 16 : 0);
  else if (run) { const a = (p.anim || 0) / TAU; f = 2 + Math.floor((a - Math.floor(a)) * 8) + (carry ? 16 : 0); }
  else f = (Math.floor(tick / 28) % 2) + (carry ? 16 : 0);
  let face = p.face || 1;
  if (!dead && !win && typeof G !== 'undefined') {            // extra poses: hurt, swimming, skidding to a stop
    if (p.hurtT > 0) f = 33;
    else if (G.L && G.L.water && air && !(p.throwT > 0) && G.state !== 'title') f = 28 + (Math.floor(tick / 7) % 4);
    else if (p.skid > 0 && p.onGround && !carry) { f = 32; face = -face; }
  }
  const cx = p.x + p.w / 2, by = p.y + p.h, S = 72;
  ctx.save(); ctx.translate(cx, by);
  if (!dead && !air) { ell(ctx, 0, 0.5, 13, 3); fs(ctx, 'rgba(0,0,0,.22)'); }
  ctx.scale(face, 1);
  if (dead) { ctx.translate(0, -22); ctx.rotate(tick * 0.25); ctx.translate(0, 22); }
  const sq = p.squash || 0; ctx.scale(1 + sq * 0.5, 1 - sq);
  if (p.stampede > 0) { ctx.shadowColor = '#ffd84a'; ctx.shadowBlur = 14; }
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(HEROIMG, (f % 7) * 192, Math.floor(f / 7) * 192, 192, 192, -S * 0.483, -S * 0.923 + 1.5, S, S);
  ctx.shadowBlur = 0;
  if (p.hooves && !dead) { [[5, -4], [-6, -4]].forEach(q => { ctx.beginPath(); ctx.moveTo(q[0] - 3, q[1] - 2); ctx.quadraticCurveTo(q[0] - 10, q[1] - 9, q[0] - 5.5, q[1] - 2.5); fs(ctx, '#fffdf2', C.ink, 1); }); }
  ctx.restore();
  if (p.shield && !dead) {
    ell(ctx, cx, by + 1, 17, 4.5); fs(ctx, null, 'rgba(90,235,170,.8)', 2);
    for (let i = 0; i < 3; i++) { const a = tick * 0.07 + i * TAU / 3, back = Math.sin(a) < 0; ctx.globalAlpha = back ? 0.4 : 1; drawIcon('shield', cx + Math.cos(a) * 22, by - 21 + Math.sin(a) * 6, back ? 0.42 : 0.54); }
    ctx.globalAlpha = 1;
  }
}
