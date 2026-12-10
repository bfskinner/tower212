"use strict";
/* Game state, level loading, blocks, power-ups and damage. */
const towerImg = new Image(); towerImg.src = 'assets/water-tower.png';
const TOWER_H = 10 * T, TOWER_W = Math.round(TOWER_H * 305 / 540);
const G = { state: 'title', li: 0, L: null, B: null, TS: null, p: null, score: 0, coins: 0, lives: 3, time: 0, tick: 0, cam: 0, shake: 0, combo: 0,
  parts: [], items: [], balls: [], pops: [], flyCoins: [], texts: [], bumps: [], multi: {}, spawn: null, t: 0, tally: 0,
  camp: 'classic', levels: null, run: { ticks: 0, lost: 0 }, zone: { x0: 0, x1: 0 }, warp: null, banner: null, menu: 0 };
const camClamp = v => clamp(v, G.zone.x0, G.zone.x1 - VW);
const POWER_NAME = { shield: 'SHIELD', stampede: 'STAMPEDE!', football: 'FOOTBALLS', hooves: 'DOUBLE JUMP', magnet: 'COIN MAGNET', heart: '1-UP' };

function newPlayer(x, y) {
  return { x, y, w: 24, h: 40, vx: 0, vy: 0, face: 1, onGround: false, coyote: 0, jbuf: 0, ride: null, jumping: false, anim: 0, squash: 0, throwT: 0,
    shield: false, football: false, hooves: false, airJump: 0, stampede: 0, magnet: 0, inv: 0, order: [], hurtT: 0, skid: 0 };
}
function loadLevel(i, keepSpawn) {
  const old = G.L; G.li = i; G.L = G.levels[i](); G.B = buildBackground(G.L.theme); G.TS = buildTiles(G.L.theme, G.L.accent);
  if (!keepSpawn) { G.spawn = { x: 2 * T, y: GROUND * T }; G.multi = {}; }
  else { G.L.g = old.g; G.L.box = old.box; G.L.cps.forEach(c => { if (c.x <= G.spawn.x) c.on = true; }); }   // coins and boxes already taken stay taken
  G.zone = { x0: 0, x1: G.L.mainW * T }; G.warp = null; G.banner = null;
  G.p = newPlayer(G.spawn.x, G.spawn.y - 40);
  G.time = 300; G.tick = 0; G.parts = []; G.balls = []; G.pops = []; G.flyCoins = []; G.texts = []; G.bumps = []; G.combo = 0; G.shake = 0;
  G.items = G.L.items.map(o => Object.assign({}, o));
  G.cam = camClamp(G.p.x - VW * 0.38);
  G.state = 'intro'; G.t = 130;
}
function startGame(camp) { G.camp = camp || 'classic'; G.levels = CAMPAIGNS[G.camp].levels; G.score = 0; G.coins = 0; G.lives = 3; G.run = { ticks: 0, lost: 0 }; loadLevel(0); }

function press(code) {
  if (code === 'KeyM' && G.state !== 'entry') { muted = !muted; return; }
  if (menuPress(code)) return;
  if (G.state === 'intro' && (code === 'Enter' || code === 'Space')) { G.t = Math.min(G.t, 8); return; }
  if (code === 'KeyP' || code === 'Escape') { if (G.state === 'play') G.state = 'pause'; else if (G.state === 'pause') G.state = 'play'; return; }
  if (G.state === 'pause' && code === 'Enter') { G.state = 'play'; return; }
  if (G.state !== 'play') return;
  const p = G.p;
  if ((code === 'ArrowDown' || code === 'KeyS') && p.onGround) { tryTunnel(); return; }
  if (isJumpKey(code)) {
    if (G.L.water) { p.vy = -4.9; p.jumping = false; sfx.splash(); for (let i = 0; i < 3; i++) puff(p.x + p.w / 2 + (i - 1) * 6, p.y + p.h, 'rgba(220,245,255,.8)'); }
    else if (!p.onGround && p.coyote <= 0 && p.hooves && p.airJump > 0) {            // double jump
      p.airJump--; p.vy = -11.5; p.jumping = true; p.squash = -0.14; sfx.jump2();
      for (let i = 0; i < 8; i++) puff(p.x + p.w / 2 + (i - 4) * 3, p.y + p.h, '#fffdf2');
    } else p.jbuf = 7;
  } else if (isThrowKey(code) && p.football && G.balls.length < 2) {
    G.balls.push({ x: p.x + (p.face > 0 ? p.w - 2 : -10), y: p.y + 12, w: 12, h: 10, vx: p.face * 7.5 + p.vx * 0.3, vy: -2.6, life: 160, rot: 0, bounces: 0 });
    p.throwT = 10; sfx.throw_();
  }
}

/* ---------- tiles and collision ---------- */
const SOLID = '#BX?U[]{}';
function tile(c, r) { const L = G.L; if (r < 0 || r >= ROWS || c < 0 || c >= L.W) return ' '; return L.g[r][c]; }
function solid(c, r) { if (c < 0 || c >= G.L.W) return true; return SOLID.includes(tile(c, r)); }
function moveX(o, dx) {
  o.x += dx;
  const r0 = Math.floor(o.y / T), r1 = Math.floor((o.y + o.h - 0.01) / T);
  if (dx > 0) { const c = Math.floor((o.x + o.w) / T); for (let r = r0; r <= r1; r++) if (solid(c, r)) { o.x = c * T - o.w - 0.01; return true; } }
  else if (dx < 0) { const c = Math.floor(o.x / T); for (let r = r0; r <= r1; r++) if (solid(c, r)) { o.x = (c + 1) * T; return true; } }
  return false;
}
function moveY(o, dy) {
  o.y += dy;
  const c0 = Math.floor(o.x / T), c1 = Math.floor((o.x + o.w - 0.01) / T);
  if (dy > 0) { const r = Math.floor((o.y + o.h) / T); for (let c = c0; c <= c1; c++) if (solid(c, r)) { o.y = r * T - o.h; return { floor: true }; } }
  else if (dy < 0) {
    const r = Math.floor(o.y / T); let best = -1, bd = 1e9;
    for (let c = c0; c <= c1; c++) if (solid(c, r)) { const d = Math.abs((c + 0.5) * T - (o.x + o.w / 2)); if (d < bd) { bd = d; best = c; } }
    if (best >= 0) { o.y = (r + 1) * T; return { ceil: true, c: best, r }; }
  }
  return null;
}
const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

/* ---------- effects ---------- */
function burst(x, y, n, colors, sp, type) {
  for (let i = 0; i < n; i++) { const m = 34 + Math.random() * 26; G.parts.push({ x, y, vx: (Math.random() - 0.5) * (sp || 6), vy: -Math.random() * (sp || 6), g: 0.25, life: m, max: m, c: colors[i % colors.length], s: 3 + Math.random() * 3, type: type || 'sq', rot: Math.random() * 6 }); }
}
function puff(x, y, col) { G.parts.push({ x, y, vx: (Math.random() - 0.5) * 1.6, vy: -Math.random() * 0.8, g: -0.01, life: 22, max: 22, c: col || 'rgba(255,255,255,.8)', s: 3 + Math.random() * 3, type: 'dust' }); }
function floatText(s, x, y, col) { G.texts.push({ s, x, y, t: 56, col: col || '#fff' }); }
function addScore(n, x, y) { G.score += n; if (x !== undefined) floatText('' + n, x, y); }
function addCoin(x, y) {
  G.coins++; G.score += 100; sfx.coin(); burst(x, y, 5, ['#ffd94a', '#fff3b0'], 4, 'star');
  if (G.coins % 50 === 0) { G.lives++; sfx.oneup(); floatText('1-UP', x, y - 16, '#8dffb8'); }
}
function popCoin(c, r) { G.pops.push({ x: (c + 0.5) * T, y: (r + 0.5) * T, vy: -7.5, t: 30 }); addCoin((c + 0.5) * T, r * T); }

/* ---------- blocks ---------- */
function bumpBlock(c, r) {
  const L = G.L, ch = tile(c, r), key = c + ',' + r;
  G.bumps.push({ c, r, t: 10 }); G.shake = Math.max(G.shake, 2);
  if (tile(c, r - 1) === 'o') { L.g[r - 1][c] = ' '; popCoin(c, r - 1); }                 // a coin resting on the block is knocked loose and collected
  L.en.forEach(e => { if (e.alive && !e.dead && FOES[e.t].kind !== 'fly' && Math.abs(e.y + e.h - r * T) < 5 && e.x + e.w > c * T && e.x < (c + 1) * T) killFoe(e, 'flip'); });
  G.items.forEach(it => { if (it.rise <= 0 && Math.abs(it.y + it.h - r * T) < 12 && it.x + it.w > c * T && it.x < (c + 1) * T) it.hop = 12; });
  if (ch !== '?') { sfx.bump(); return; }
  const kind = L.box[key] || 'coin';
  if (kind === 'coin') { L.g[r][c] = 'U'; popCoin(c, r - 1); }
  else if (kind === 'multi') { const n = (G.multi[key] || 0) + 1; G.multi[key] = n; popCoin(c, r - 1); if (n >= 6) L.g[r][c] = 'U'; }
  else { L.g[r][c] = 'U'; G.items.push({ kind, x: c * T + 5, y: r * T + 5, w: 26, h: 26, rise: T + 4 }); sfx.item(); }
}

/* ---------- power-ups and damage ---------- */
function applyPower(kind, x, y) {
  const p = G.p;
  if (kind !== 'heart') { p.order = p.order.filter(k => k !== kind); p.order.push(kind); }
  G.banner = { kind, t: 170 };
  if (kind === 'shield') p.shield = true;
  else if (kind === 'stampede') p.stampede = 480;
  else if (kind === 'football') { p.football = true; p.ballHint = 420; }
  else if (kind === 'hooves') { p.hooves = true; p.airJump = 1; }
  else if (kind === 'magnet') p.magnet = 720;
  else if (kind === 'heart') G.lives++;
  G.score += 500; floatText(POWER_NAME[kind], x, y - 14, '#ffe36a');
  burst(x, y, 14, [C.brgold, '#fff', '#19a274'], 7, 'star'); (kind === 'heart' ? sfx.oneup : sfx.power)();
}
function hurt(force) {
  const p = G.p;
  if (G.state !== 'play') return;
  if (!force) {
    if (p.inv > 0 || p.stampede > 0) return;
    if (p.shield) { p.shield = false; p.inv = 110; p.vy = -6; sfx.down(); burst(p.x + p.w / 2, p.y + 18, 14, ['#bff5dd', '#fff', '#3cd296'], 7, 'star'); floatText('SHIELD BROKEN', p.x + p.w / 2, p.y - 10, '#bff5dd'); return; }
    if (p.football || p.hooves) {                        // a hit costs only the power picked up most recently
      const lose = p.order.filter(k => (k === 'football' && p.football) || (k === 'hooves' && p.hooves)).pop() || (p.football ? 'football' : 'hooves');
      if (lose === 'football') p.football = false; else { p.hooves = false; p.airJump = 0; }
      p.inv = 120; p.hurtT = 26; p.vy = -6; sfx.down(); floatText(POWER_NAME[lose] + ' LOST', p.x + p.w / 2, p.y - 10, '#ffb3a6'); return;
    }
  }
  sfx.hurt(); G.lives--; G.run.lost++; G.state = 'dead'; G.t = 95; p.vy = -11; p.vx = 0; p.stampede = 0; p.shield = false; G.shake = 8;
}
function killFoe(e, mode, quiet) {
  if (e.dead || !e.alive) return;
  e.dead = { mode, t: mode === 'squash' ? 26 : 70, max: mode === 'squash' ? 26 : 70, vx: (Math.random() - 0.5) * 3 }; e.vy = -6.5;
  G.combo++; const pts = Math.min(1600, 100 * Math.pow(2, Math.min(G.combo, 4)));
  addScore(pts, e.x + e.w / 2, e.y - 6); burst(e.x + e.w / 2, e.y + e.h / 2, 9, ['#fff', '#ffe36a', '#ffb347'], 6, 'star');
  if (!quiet) (mode === 'squash' ? sfx.stomp : sfx.thud)();
}
function damageFoe(e) { // a football hit: knights lose the helmet first
  if (e.hp > 1) { e.hp--; e.hitT = 14; sfx.clank(); burst(e.x + e.w / 2, e.y + 4, 8, ['#5c626e', '#e9b93a', '#2f323a'], 7); }
  else killFoe(e, 'flip');
}
