"use strict";
/* Draws the level, everything in it, and the heads-up display. */
function label(s, x, y, size, color, align, font) {
  ctx.font = (font || 'bold') + ' ' + size + 'px "Trebuchet MS", Verdana, sans-serif'; ctx.textAlign = align || 'center';
  ctx.lineWidth = Math.max(3, size / 6); ctx.strokeStyle = 'rgba(0,36,25,.92)'; ctx.lineJoin = 'round'; ctx.strokeText(s, x, y);
  ctx.fillStyle = color || '#fff'; ctx.fillText(s, x, y);
}
function drawTower(x, base, w, h) {
  ell(ctx, x + w / 2, base + 2, w * 0.62, 9); fs(ctx, 'rgba(0,0,0,.25)');
  if (towerImg.complete && towerImg.naturalWidth) ctx.drawImage(towerImg, x, base - h, w, h);
  else { rrect(ctx, x + w * 0.25, base - h * 0.7, w * 0.5, h * 0.7, 4); fs(ctx, '#f4f4f0', C.ink, 2); rrect(ctx, x, base - h, w, h * 0.34, 30); fs(ctx, C.green, C.ink, 2); }
  rrect(ctx, x + w * 0.12, base - 7, w * 0.76, 9, 3); fs(ctx, vgrad(ctx, base - 7, base + 2, ['#e3e6ea', '#9aa3ab']), C.ink, 1.5);
}

function drawWorld() {
  const L = G.L, S = G.TS, p = G.p, tick = G.tick, cam = Math.round(G.cam * 2) / 2;
  const sx = (Math.random() - 0.5) * G.shake, sy = (Math.random() - 0.5) * G.shake;
  const inRoom = G.zone.x0 > 0;
  if (inRoom) drawRoomBg(cam); else drawBackground(G.B, cam, tick);
  ctx.save(); ctx.translate(-cam + sx, sy);
  drawTower(L.tower * T, GROUND * T, TOWER_W, TOWER_H);
  L.cps.forEach(c => { if (c.x > cam - 80 && c.x < cam + VW + 40) drawCheckpoint(c, tick); });
  // tiles
  const c0 = Math.max(0, Math.floor(cam / T) - 1), c1 = Math.min(L.W - 1, c0 + Math.ceil(VW / T) + 2);
  for (let r = 0; r < ROWS; r++) for (let c = c0; c <= c1; c++) {
    const ch = L.g[r][c]; if (ch === ' ') continue;
    let y = r * T; const x = c * T;
    for (const b of G.bumps) if (b.c === c && b.r === r) y -= Math.sin((10 - b.t) / 10 * Math.PI) * 8;
    if (ch === 'o') drawCoin(x + T / 2, y + T / 2, tick, c);
    else if (ch === '?') { const k = L.box[c + ',' + r]; drawPrize(S, k && k !== 'coin' && k !== 'multi', x, y, tick, c); }
    else { drawTile(S, ch, c, r, x, y, L); if (ch === '#' && r > 0 && L.g[r - 1][c] === ' ') drawDeco(c, x, y, G.B.th, tick); }
  }
  L.mv.forEach(drawMover);
  L.tunnels.forEach(t => { if (t.to) { const ax = (t.x + 1) * T, ay = t.top * T - 16 + Math.sin(tick * 0.12) * 3; poly(ctx, [[ax - 8, ay - 8], [ax + 8, ay - 8], [ax, ay + 4]]); fs(ctx, C.brgold, C.ink, 1.5); } });
  G.items.forEach(it => {
    if (it.rise <= 0) { const gx = it.x + it.w / 2, gy = it.y + it.h / 2, pr = 22 + Math.sin(tick * 0.1 + it.x) * 4, gl = ctx.createRadialGradient(gx, gy, 4, gx, gy, pr); gl.addColorStop(0, 'rgba(255,236,140,.55)'); gl.addColorStop(1, 'rgba(255,236,140,0)'); circ(ctx, gx, gy, pr); fs(ctx, gl);
      if (tick % 14 === 0) G.parts.push({ x: gx + (Math.random() - 0.5) * 24, y: gy + 8, vx: 0, vy: -0.7, g: 0, life: 26, max: 26, c: '#fff3a6', s: 2.4, type: 'star', rot: 0 }); }
    if (it.rise > 0) { ctx.save(); ctx.beginPath(); ctx.rect(it.x - 20, it.y - 40, 66, 40 + (T + 4 - it.rise) - 5); ctx.clip(); drawItem(it, tick); ctx.restore(); }
    else drawItem(it, tick);
  });
  L.en.forEach(e => { if (e.alive && e.x > cam - 80 && e.x < cam + VW + 80) drawRival(e, tick); });
  G.balls.forEach(b => { ctx.save(); ctx.translate(b.x + b.w / 2, b.y + b.h / 2); ctx.rotate(b.rot); ctx.scale(0.62, 0.62); ICON.football(ctx); ctx.restore(); });
  G.flyCoins.forEach(f => drawCoin(f.x, f.y, tick, f.x));
  G.pops.forEach(q => drawCoin(q.x, q.y, tick * 3, 0));
  // hero (sinks behind the rim while using a tunnel)
  if (G.warp) { ctx.save(); ctx.beginPath(); ctx.rect(cam - 10, -40, VW + 20, G.warp.tun.top * T + 41); ctx.clip(); }
  if (G.state === 'dead') drawHero(p, tick, 'dead');
  else if (!(p.inv > 0 && tick % 6 < 3)) {
    const ending = p.stampede > 0 && p.stampede < 100 && tick % 10 < 5, keep = p.stampede;
    if (ending) p.stampede = 0;
    drawHero(p, tick, G.state === 'clear' && G.slid && p.vx === 0 ? 'win' : 'play');
    p.stampede = keep;
  }
  if (G.warp) ctx.restore();
  // particles and floating score text
  for (const q of G.parts) {
    const k = q.life / q.max; ctx.globalAlpha = Math.min(1, k * 1.6);
    if (q.type === 'dust') { circ(ctx, q.x, q.y, q.s * (1.6 - k)); fs(ctx, q.c); }
    else if (q.type === 'star') { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot); starPath(ctx, 0, 0, q.s * (0.5 + k), q.s * 0.3, 4); fs(ctx, q.c); ctx.restore(); }
    else { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot); ctx.fillStyle = q.c; ctx.fillRect(-q.s / 2, -q.s / 2, q.s, q.s); ctx.restore(); }
  }
  ctx.globalAlpha = 1;
  for (const q of G.texts) { ctx.globalAlpha = Math.min(1, q.t / 18); label(q.s, q.x, q.y, 15, q.col); }
  ctx.globalAlpha = 1;
  ctx.restore();
  if (!inRoom) { drawWeather(G.B, cam, tick); drawWorldFx(G.B, cam, tick); }
  drawHUD(); drawBanner();
}

function chip(x, y, w, h) { rrect(ctx, x, y, w, h, h / 2); fs(ctx, 'rgba(0,52,36,.78)', 'rgba(207,196,147,.9)', 1.5); }
function drawHUD() {
  const p = G.p, L = G.L, tick = G.tick;
  // lives
  chip(12, 10, 92, 30); drawIcon('heart', 30, 25, 0.8); label('× ' + Math.max(0, G.lives), 48, 32, 19, '#fff', 'left');
  // coins
  chip(112, 10, 100, 30); ctx.drawImage(COINF[0].c, 118, 12, 26, 26); label('× ' + G.coins, 148, 32, 19, '#ffe36a', 'left');
  // score
  chip(220, 10, 150, 30); label(String(G.score).padStart(7, '0'), 295, 32, 19, '#fff');
  // level
  const lv = (G.li + 1) + ' of ' + G.levels.length + '   ' + L.name.toUpperCase();
  chip(382, 10, 454, 30); label(lv, 609, 31, lv.length > 34 ? 13 : 15.5, C.gold);
  chip(VW - 112, 46, 100, 22); label('RUN ' + Scores.clock(Math.floor(G.run.ticks / 60)), VW - 62, 62, 12.5, '#fff');
  // time
  const low = G.time <= 30;
  chip(VW - 112, 10, 100, 30); circ(ctx, VW - 94, 25, 8.5); fs(ctx, '#fffdf2', C.ink, 1.5);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(VW - 94, 25); ctx.lineTo(VW - 94, 19.5); ctx.moveTo(VW - 94, 25); ctx.lineTo(VW - 90, 27); ctx.stroke();
  label('' + Math.max(0, G.time), VW - 24, 32, 19, low && tick % 30 < 15 ? '#ff8a7a' : '#fff', 'right');
  // powers held: icon, name and either a timer or how to use it
  let x = 12; const row = 48;
  const held = [['shield', p.shield, 0, 0, 'blocks 1 hit'], ['football', p.football, 0, 0, 'X to throw'], ['hooves', p.hooves, 0, 0, 'jump twice'], ['stampede', p.stampede > 0, p.stampede, 480, ''], ['magnet', p.magnet > 0, p.magnet, 720, '']];
  held.forEach(h => {
    if (!h[1]) return;
    const w = 128, fade = h[3] && h[2] < 120 && tick % 16 < 8;
    rrect(ctx, x, row, w, 34, 12); fs(ctx, 'rgba(0,52,36,.82)', fade ? '#ff8a7a' : C.brgold, 1.8);
    circ(ctx, x + 18, row + 17, 14); fs(ctx, '#fffdf2'); drawIcon(h[0], x + 18, row + 17, 0.78);
    label(POWER_NAME[h[0]].replace('!', ''), x + 37, row + 15, 11.5, '#ffe36a', 'left');
    if (h[3]) { rrect(ctx, x + 37, row + 20, 82, 7, 3.5); fs(ctx, 'rgba(0,0,0,.45)'); rrect(ctx, x + 37, row + 20, Math.max(4, 82 * h[2] / h[3]), 7, 3.5); fs(ctx, fade ? '#ff8a7a' : C.brgold); }
    else label(h[4], x + 37, row + 28, 10.5, '#fff', 'left');
    x += w + 6;
  });
}
