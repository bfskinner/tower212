"use strict";
/* One step of the simulation: player, platforms, pickups. Rivals are in 62-foes.js. */
function updateFx() {
  G.parts = G.parts.filter(q => { q.x += q.vx; q.y += q.vy; q.vy += q.g; q.rot += 0.2; return --q.life > 0; });
  G.pops = G.pops.filter(q => { q.y += q.vy; q.vy += 0.5; return --q.t > 0; });
  G.texts = G.texts.filter(q => { q.y -= 0.7; return --q.t > 0; });
  G.bumps = G.bumps.filter(b => --b.t > 0);
}
function firework(x, y) { const cols = [[C.brgold, '#fff'], ['#19a274', '#bff5dd'], ['#fff', C.gold]][Math.floor(Math.random() * 3)]; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, s = 2.5 + Math.random() * 2.5, m = 40 + Math.random() * 20; G.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: 0.05, life: m, max: m, c: cols[i % 2], s: 3.5, type: 'star', rot: 0 }); } }

function update() {
  G.tick++; G.shake *= 0.85;
  if (G.state === 'intro') { if (--G.t <= 0) G.state = 'play'; return; }
  if (G.state === 'dead') {
    const p = G.p; p.vy += 0.6; p.y += p.vy; updateFx();
    if (--G.t <= 0) { if (G.lives <= 0) { G.state = 'gameover'; sfx.over(); } else loadLevel(G.li, true); }
    return;
  }
  if (G.state === 'clear') { updateClear(); updateFx(); return; }
  if (G.state === 'warp') { G.run.ticks++; updateWarp(); updateFx(); return; }
  if (G.state === 'title' || G.state === 'scores') return;
  if (G.state === 'win' || G.state === 'entry') { if (G.tick % 28 === 0) firework(G.cam + 120 + Math.random() * 720, 90 + Math.random() * 200); updateFx(); return; }
  if (G.state !== 'play') return;

  const L = G.L, p = G.p;
  G.run.ticks++; if (G.banner && --G.banner.t <= 0) G.banner = null;
  if (G.tick % 60 === 0) { G.time--; if (G.time <= 0) { hurt(true); return; } if (G.time <= 30) sfx.tick(); }

  // moving platforms
  L.mv.forEach(m => {
    const ox = m.x, oy = m.y;
    if (m.axis === 'x') { m.x += m.sp * m.dir; if (m.x >= m.hi) { m.x = m.hi; m.dir = -1; } if (m.x <= m.lo) { m.x = m.lo; m.dir = 1; } }
    else { m.y += m.sp * m.dir; if (m.y >= m.hi) { m.y = m.hi; m.dir = -1; } if (m.y <= m.lo) { m.y = m.lo; m.dir = 1; } }
    m.dx = m.x - ox; m.dy = m.y - oy;
  });
  if (p.ride) { moveX(p, p.ride.dx); p.y = p.ride.y - p.h; }

  // run and jump
  const boost = p.stampede > 0 ? 1.3 : 1, dir = (inR() ? 1 : 0) - (inL() ? 1 : 0), max = (inRun() ? 5.6 : 3.6) * boost * (L.water ? 0.74 : 1), wasGround = p.onGround;
  p.skid = dir && p.onGround && p.vx * dir < -1.5 ? 6 : Math.max(0, p.skid - 1); if (p.hurtT > 0) p.hurtT--;
  if (dir) { if (p.onGround && p.vx * dir < -2 && G.tick % 3 === 0) puff(p.x + p.w / 2, p.y + p.h); p.vx += dir * (p.onGround ? 0.5 : 0.35) * boost; p.face = dir; }
  else { p.vx *= p.onGround ? 0.78 : 0.95; if (Math.abs(p.vx) < 0.1) p.vx = 0; }
  if (Math.abs(p.vx) > max) p.vx += (Math.sign(p.vx) * max - p.vx) * 0.2;
  p.coyote = p.onGround ? 7 : p.coyote - 1;
  if (p.jbuf > 0) p.jbuf--;
  if (p.jbuf > 0 && p.coyote > 0 && !L.water) { p.vy = -13; p.jbuf = 0; p.coyote = 0; p.onGround = false; p.ride = null; p.jumping = true; p.squash = -0.16; sfx.jump(); puff(p.x + 6, p.y + p.h); puff(p.x + p.w - 6, p.y + p.h); }
  if (p.jumping && !inJump() && p.vy < -5) p.vy = -5;
  if (p.vy >= 0) p.jumping = false;
  p.vy = L.water ? Math.min(p.vy + 0.17, 2.7) : Math.min(p.vy + 0.6, 14);
  if (L.water && p.y < 6 && p.vy < 0) { p.y = 6; p.vy = 0; }
  if (L.water && G.tick % 26 === 0) G.parts.push({ x: p.x + p.w / 2 + p.face * 8, y: p.y + 8, vx: 0, vy: -0.9, g: -0.004, life: 60, max: 60, c: 'rgba(225,245,255,.7)', s: 2 + Math.random() * 2, type: 'dust' });

  const prevBottom = p.y + p.h;
  if (moveX(p, p.vx)) p.vx = 0;
  p.onGround = false;
  const res = moveY(p, p.vy);
  if (res && res.floor) { p.vy = 0; p.onGround = true; p.ride = null; }
  else if (res && res.ceil) { p.vy = 1; bumpBlock(res.c, res.r); }
  let rode = null;                                         // platforms carry the player, including a lift rising from ground level
  if (p.vy >= 0) for (const m of L.mv) if (p.x + p.w > m.x && p.x < m.x + m.w && prevBottom <= m.y - m.dy + 8 && p.y + p.h >= m.y) { rode = m; break; }
  p.ride = rode;
  if (rode) { p.y = rode.y - p.h; p.vy = 0; p.onGround = true; }
  if (p.onGround && !wasGround) { p.squash = 0.2; G.combo = 0; if (p.hooves) p.airJump = 1; puff(p.x + 4, p.y + p.h); puff(p.x + p.w - 4, p.y + p.h); }
  p.squash *= 0.8; if (p.inv > 0) p.inv--; if (p.throwT > 0) p.throwT--; if (p.ballHint > 0) p.ballHint--;
  p.anim += Math.abs(p.vx) * 0.085;
  if (p.stampede > 0) { p.stampede--; if (G.tick % 2 === 0) G.parts.push({ x: p.x + p.w / 2 - p.face * 8, y: p.y + 8 + Math.random() * 28, vx: -p.vx * 0.2, vy: -0.4, g: 0, life: 20, max: 20, c: '#ffe36a', s: 4, type: 'star', rot: 0 }); if (p.stampede === 0) sfx.down(); }

  // coins and spikes under the player
  const c0 = Math.floor(p.x / T), c1 = Math.floor((p.x + p.w) / T), r0 = Math.floor(p.y / T), r1 = Math.floor((p.y + p.h - 1) / T);
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
    const ch = tile(c, r);
    if (ch === 'o') { L.g[r][c] = ' '; addCoin((c + 0.5) * T, (r + 0.5) * T); }
    else if (ch === '^' && p.y + p.h > r * T + 16 && p.x + p.w > c * T + 6 && p.x < (c + 1) * T - 6) hurt();
  }
  if (G.state !== 'play') return;

  // coin magnet
  if (p.magnet > 0) {
    p.magnet--;
    const pc = Math.floor((p.x + p.w / 2) / T), pr = Math.floor((p.y + p.h / 2) / T);
    for (let r = pr - 4; r <= pr + 4; r++) for (let c = pc - 5; c <= pc + 5; c++) if (tile(c, r) === 'o') { L.g[r][c] = ' '; G.flyCoins.push({ x: (c + 0.5) * T, y: (r + 0.5) * T, v: 1.5 }); }
  }
  G.flyCoins = G.flyCoins.filter(f => {
    const dx = p.x + p.w / 2 - f.x, dy = p.y + p.h / 2 - f.y, d = Math.hypot(dx, dy) || 1; f.v = Math.min(f.v + 0.5, 12);
    f.x += dx / d * f.v; f.y += dy / d * f.v;
    if (d < 16) { addCoin(f.x, f.y); return false; } return true;
  });

  // power-ups
  G.items = G.items.filter(it => {
    if (it.rise > 0) { it.rise--; it.y -= 1; if (it.rise === 0) { it.vx = p.x + p.w / 2 < it.x + 13 ? -1.3 : 1.3; it.vy = 0; } }
    else if (it.vx !== undefined) {                       // slides off its block and along the ground so it can always be reached
      if (it.hop > 0) { it.hop = 0; it.vy = -6; }
      it.vy = Math.min(it.vy + 0.4, 10); const fl = moveY(it, it.vy); if (fl) it.vy = 0;
      if (moveX(it, it.vx)) it.vx = -it.vx;
      if (it.y > VH + 40) return false;
    }
    else if (it.hop > 0) { it.hop--; it.y -= it.hop > 6 ? 2 : -2; }
    if (it.rise < 12 && hit(p, it)) { applyPower(it.kind, it.x + 13, it.y + 13); return false; }
    return true;
  });

  // footballs
  G.balls = G.balls.filter(b => {
    b.vy += 0.45; b.x += b.vx; b.y += b.vy; b.rot += 0.35 * Math.sign(b.vx);
    if (solid(Math.floor((b.x + (b.vx > 0 ? b.w : 0)) / T), Math.floor((b.y + b.h / 2) / T))) { for (let i = 0; i < 5; i++) puff(b.x + 6, b.y + 5, '#d9b08a'); sfx.thud(); return false; }
    if (b.vy > 0 && solid(Math.floor((b.x + b.w / 2) / T), Math.floor((b.y + b.h) / T))) { b.y = Math.floor((b.y + b.h) / T) * T - b.h; b.vy = -5.6; b.bounces++; }
    for (const e of L.en) if (e.alive && !e.dead && !(e.t === 'chomper' && e.k < 0.2) && hit(b, e)) { damageFoe(e); return false; }
    return --b.life > 0 && b.bounces < 5 && b.y < VH + 40 && b.x > G.cam - 60 && b.x < G.cam + VW + 60;
  });

  updateFoes(prevBottom);
  if (G.state !== 'play') return;

  if (G.zone.x0 === 0) L.cps.forEach(c => { if (!c.on && p.x > c.x) { c.on = true; G.spawn = { x: c.x, y: GROUND * T }; sfx.cp(); burst(c.x + 20, GROUND * T - 80, 14, [C.brgold, '#19a274', '#fff'], 6, 'star'); floatText('CHECKPOINT', c.x + 10, GROUND * T - 100, '#ffe36a'); } });
  if (p.y > VH + 60) { hurt(true); return; }
  if (G.zone.x0 === 0 && p.x + p.w > L.tower * T + TOWER_W * 0.2) {         // grab the water tower: the higher the grab, the bigger the bonus
    const tiles = Math.max(0, Math.round((GROUND * T - (p.y + p.h)) / T)), bonus = 500 + tiles * 300;
    G.state = 'clear'; G.t = 0; G.slid = false; G.tally = G.time; p.stampede = 0; p.vx = 0; p.x = L.tower * T + TOWER_W * 0.2 - p.w + 5; p.face = 1;
    addScore(bonus, p.x, p.y - 20); floatText('TOWER GRAB', p.x, p.y - 38, '#ffe36a'); sfx.cp();
  }

  const look = camClamp(p.x - VW * 0.38 + p.face * 46);
  G.cam += (look - G.cam) * 0.09;
  updateFx();
}

function updateClear() {
  const p = G.p, L = G.L; G.t++;
  if (!G.slid) {                                          // slide down the side of the tower
    p.vy = 2; p.onGround = false; const fl = moveY(p, 3.4);
    if (G.t % 4 === 0) { puff(p.x + p.w, p.y + p.h - 4, '#fff'); beep(900 - G.t * 6, 0.05, 'square', 0.025); }
    if (fl && fl.floor) { G.slid = true; p.onGround = true; p.vy = 0; p.squash = 0.2; G.t = 20; sfx.clear(); }
    const w0 = camClamp(L.tower * T + TOWER_W / 2 - VW * 0.55); G.cam += (w0 - G.cam) * 0.05;
    return;
  }
  const target = L.tower * T + TOWER_W / 2 - p.w / 2 - 6;
  p.vy = Math.min(p.vy + 0.6, 14); const r = moveY(p, p.vy); p.onGround = !!(r && r.floor); if (p.onGround) p.vy = 0;
  if (p.x < target) { p.x += 2.2; p.vx = 2.2; p.face = 1; p.anim += 0.2; } else { p.vx = 0; if (G.t % 46 === 0 && p.onGround) p.vy = -7.5; }
  if (G.t % 22 === 0) firework(L.tower * T - 160 + Math.random() * (TOWER_W + 320), 70 + Math.random() * 190);
  if (G.t > 60 && G.tally > 0) { const d = Math.min(G.tally, 3); G.tally -= d; G.score += d * 10; if (G.t % 4 === 0) sfx.tick(); }
  const want = camClamp(L.tower * T + TOWER_W / 2 - VW * 0.55); G.cam += (want - G.cam) * 0.05;
  if (G.t > 250 && G.tally <= 0) { if (G.li + 1 < G.levels.length) loadLevel(G.li + 1); else finishRun(); }
}

/* ---------- tunnels: press Down on one that leads somewhere ---------- */
function tryTunnel() {
  const p = G.p, cx = p.x + p.w / 2;
  const t = G.L.tunnels.find(q => q.to && Math.abs(p.y + p.h - q.top * T) < 3 && cx > q.x * T + 8 && cx < (q.x + 2) * T - 8);
  if (!t) return;
  G.state = 'warp'; G.warp = { t: 0, tun: t, phase: 'in' }; p.vx = 0; p.vy = 0; p.ride = null; sfx.down();
}
function updateWarp() {
  const w = G.warp, p = G.p, L = G.L; w.t++;
  if (w.phase === 'in') {
    p.x += ((w.tun.x + 1) * T - p.w / 2 - p.x) * 0.25; p.y += 1.5;
    if (w.t >= 30) {
      const d = w.tun.to; G.zone = d.room ? { x0: L.room.x0, x1: L.room.x1 } : { x0: 0, x1: L.mainW * T };
      if (d.rise) { p.x = d.x; p.y = d.rise.top * T; w.tun = d.rise; w.phase = 'out'; w.t = 0; G.spawn = { x: d.rise.x * T - 2 * T, y: GROUND * T }; }
      else { p.x = d.x; p.y = d.y; G.state = 'play'; G.warp = null; }
      G.cam = camClamp(p.x - VW * 0.38); sfx.cp();
    }
  } else { p.y -= 1.5; if (w.t >= 28) { p.y = w.tun.top * T - p.h; p.onGround = true; G.state = 'play'; G.warp = null; } }
}
