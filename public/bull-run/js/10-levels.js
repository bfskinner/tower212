"use strict";
/* Level builder and the five levels. Ground is rows 13-14; row 12 is where things stand. */
function build(W, name, theme, fn, o) {
  o = o || {};
  const TW = W + 34, g = [];                         // the extra columns hold the bonus room reached through a tunnel
  for (let r = 0; r < ROWS; r++) g.push(new Array(TW).fill(' '));
  if (!o.noFloor) for (let x = 0; x < W; x++) { g[13][x] = '#'; g[14][x] = '#'; }
  for (let r = 0; r < ROWS; r++) { g[r][W] = 'X'; g[r][W + 1] = 'X'; }
  const L = { W: TW, mainW: W, g, name, theme, sub: o.sub || '', accent: o.accent || null, en: [], mv: [], cps: [], box: {}, items: [], tower: W - 14, tunnels: [], room: null, water: !!THEMES[theme].water };
  const set = (x, y, c) => { if (y >= 0 && y < ROWS && x >= 0 && x < TW) g[y][x] = c; };
  const a = {
    W, set,
    floor(x, w) { for (let i = 0; i < w; i++) { set(x + i, 13, '#'); set(x + i, 14, '#'); } },
    ceil(x, w, h) { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) set(x + i, j, '#'); },
    hang(x, w, h, top) { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) set(x + i, (top || 0) + j, 'X'); },
    tunnel(x, h, q) {                                  // a two-tile-wide tunnel standing on the ground; q.pop adds a chomper
      q = q || {}; const top = 13 - h;
      for (let j = 0; j < h; j++) { set(x, top + j, j ? '{' : '['); set(x + 1, top + j, j ? '}' : ']'); }
      const t = { x, top, h, to: null }; L.tunnels.push(t);
      if (q.pop) { const f = FOES.chomper; L.en.push({ t: 'chomper', w: f.w, h: f.h, x: x * T + T - f.w / 2, y: top * T, baseY: top * T, vx: 0, vy: 0, dir: 1, hp: 1, st: 'hide', tm: 0, ph: (x * 37) % 260, alive: true, grounded: true }); }
      return t;
    },
    bonus(xIn, xOut, hIn, hOut) {                      // go down the tunnel at xIn, cross a coin room, come back up at xOut
      const R = W + 2, tin = a.tunnel(xIn, hIn || 2), tout = a.tunnel(xOut, hOut || 2);
      for (let c = R; c < R + 30; c++) { set(c, 0, 'X'); set(c, 1, 'X'); set(c, 13, '#'); set(c, 14, '#'); }
      for (let r = 0; r < ROWS; r++) { set(R, r, 'X'); set(R + 29, r, 'X'); }
      a.coins(R + 5, 11, 5); a.plat(R + 6, 9, 4); a.coins(R + 12, 11, 4); a.q(R + 13, 8, 'multi'); a.plat(R + 16, 9, 4); a.coins(R + 17, 5, 3); a.coins(R + 18, 11, 5);
      const rt = a.tunnel(R + 25, 2);
      tin.to = { x: (R + 3) * T, y: 2 * T, room: true }; rt.to = { x: xOut * T + T - 12, room: false, rise: tout };
      L.room = { x0: R * T, x1: (R + 30) * T };
    },
    pit(x, w) { for (let i = 0; i < w; i++) { set(x + i, 13, ' '); set(x + i, 14, ' '); } },
    plat(x, y, w) { for (let i = 0; i < w; i++) { set(x + i, y, 'B'); if (g[y - 1][x + i] === ' ') set(x + i, y - 1, 'o'); } },
    coins(x, y, n) { for (let i = 0; i < n; i++) set(x + i, y, 'o'); },
    q(x, y, kind) { set(x, y, '?'); L.box[x + ',' + y] = kind || 'coin'; },   // kind: coin, multi, or a power-up name
    spikes(x, w) { for (let i = 0; i < w; i++) set(x + i, 12, '^'); },
    block(x, w, h) { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) set(x + i, 12 - j, 'X'); },
    stairs(x, h, dir) { for (let i = 0; i < h; i++) { const col = dir === -1 ? x + h - 1 - i : x + i; for (let j = 0; j <= i; j++) set(col, 12 - j, 'X'); } },
    foe(type, x, row) {
      const f = FOES[type], e = { t: type, w: f.w, h: f.h, vx: 0, vy: 0, dir: -1, hp: f.hp || 1, st: 'walk', tm: 0, ph: x * 1.7, alive: true, grounded: false };
      if (f.kind === 'fly') { e.hx = x * T; e.hy = (row === undefined ? 8 : row) * T; e.x = e.hx; e.y = e.hy; e.range = 3 * T; }
      else { e.x = x * T + (T - f.w) / 2; e.y = ((row === undefined ? 12 : row) + 1) * T - f.h; }
      L.en.push(e);
    },
    mover(x, y, w, axis, range, speed) {
      const p0 = (axis === 'x' ? x : y) * T, p1 = p0 + range * T;
      L.mv.push({ x: x * T, y: y * T, w: w * T, h: 14, axis, lo: Math.min(p0, p1), hi: Math.max(p0, p1), sp: speed, dir: range < 0 ? -1 : 1, dx: 0, dy: 0 });
    },
    item(kind, x, y) { L.items.push({ kind, x: x * T + 5, y: y * T + 5, w: 26, h: 26, rise: 0 }); },
    cp(x) { L.cps.push({ x: x * T, on: false }); }
  };
  fn(a);
  L.rivals = [...new Set(L.en.filter(e => e.t !== 'chomper').map(e => FOES[e.t].name))];
  return L;
}

const LEVELS = [
  () => build(150, 'Move-In Day', 'day', a => {
    a.coins(8, 11, 3); a.q(14, 9); a.q(16, 9, 'shield'); a.foe('tiger', 22);
    a.plat(26, 10, 3); a.tunnel(36, 2); a.pit(31, 2); a.foe('tiger', 40); a.q(43, 9); a.q(44, 9, 'football'); a.q(45, 9, 'multi'); a.foe('tiger', 50);
    a.plat(54, 10, 4); a.plat(59, 7, 3); a.pit(64, 3); a.cp(70);
    a.stairs(74, 3); a.bonus(79, 96, 2, 2); a.foe('tiger', 84); a.foe('tiger', 86); a.coins(88, 9, 4); a.foe('owl', 94, 8);
    a.pit(100, 3); a.coins(100, 8, 3); a.plat(106, 10, 3); a.q(107, 6, 'heart');
    a.foe('tiger', 114); a.foe('owl', 117, 7); a.foe('tiger', 120); a.coins(122, 11, 4); a.stairs(128, 4);
  }),
  () => build(170, 'Summer Storm', 'storm', a => {
    a.q(10, 9, 'hooves'); a.foe('wave', 14); a.spikes(18, 2); a.coins(18, 9, 2); a.pit(24, 3);
    a.plat(30, 10, 3); a.plat(35, 7, 3); a.foe('pirate', 40); a.foe('wave', 44); a.spikes(48, 3); a.foe('owl2', 50, 8);
    a.pit(56, 7); a.mover(57, 13, 2, 'x', 3, 1.2); a.cp(66);
    a.tunnel(20, 2, { pop: true }); a.q(69, 9); a.q(70, 9, 'magnet'); a.q(71, 9, 'multi'); a.foe('pirate', 74); a.foe('wave', 77); a.stairs(80, 3); a.pit(83, 3); a.stairs(86, 3, -1);
    a.foe('owl2', 92, 7); a.foe('owl2', 97, 9); a.plat(100, 10, 3); a.pit(104, 5); a.plat(105, 7, 4); a.cp(112);
    a.foe('pirate', 116); a.q(118, 9, 'shield'); a.spikes(120, 2); a.foe('wave', 125); a.pit(130, 3); a.coins(130, 9, 3);
    a.q(134, 9, 'football'); a.foe('pirate', 138); a.foe('owl2', 142, 8); a.stairs(148, 5);
  }),
  () => build(180, 'Night Class', 'night', a => {
    a.foe('knight', 10); a.q(12, 9, 'football'); a.pit(18, 3); a.spikes(24, 2);
    a.plat(28, 10, 2); a.pit(31, 10); a.plat(32, 8, 2); a.plat(36, 6, 3);
    a.foe('tiger', 46); a.foe('knight', 49); a.foe('owl3', 52, 9); a.pit(56, 8); a.mover(57, 13, 2, 'x', 4, 1.4); a.cp(68);
    a.stairs(72, 4); a.pit(76, 3); a.stairs(79, 4, -1); a.foe('knight', 88); a.tunnel(84, 3, { pop: true }); a.q(90, 9, 'stampede'); a.spikes(94, 3);
    a.mover(97, 13, 2, 'y', -4, 1); a.block(100, 9, 4); a.foe('tiger', 104, 8); a.coins(101, 7, 3); a.coins(106, 7, 2);
    a.pit(114, 3); a.foe('owl3', 116, 8); a.cp(119); a.foe('knight', 123); a.q(124, 9, 'shield'); a.q(125, 9, 'multi'); a.foe('tiger', 127);
    a.plat(130, 10, 3); a.spikes(131, 9); a.plat(135, 8, 3);
    a.foe('knight', 146); a.foe('owl3', 150, 7); a.q(153, 9, 'hooves'); a.stairs(158, 5);
  }),
  () => build(190, 'Finals Week', 'sunset', a => {
    a.spikes(8, 2); a.foe('runner', 13); a.foe('goat', 17); a.q(18, 9, 'hooves'); a.pit(22, 4); a.coins(22, 9, 4);
    a.plat(28, 10, 2); a.pit(30, 9); a.mover(31, 11, 2, 'x', 5, 1.6); a.foe('owl', 41, 8); a.foe('owl', 45, 10); a.cp(48);
    a.block(51, 3, 2); a.block(54, 3, 4); a.block(57, 3, 6); a.foe('runner', 55, 8); a.coins(57, 5, 3); a.pit(60, 5);
    a.spikes(67, 2); a.foe('cane', 71); a.q(73, 9, 'stampede'); a.spikes(76, 2); a.foe('goat', 80); a.pit(84, 3);
    a.pit(90, 12); a.mover(91, 13, 2, 'y', -3, 1.2); a.plat(95, 9, 2); a.mover(98, 10, 2, 'x', 2, 1.2); a.cp(105);
    a.foe('runner', 109); a.q(110, 9, 'football'); a.q(111, 9, 'multi'); a.foe('cane', 114); a.foe('owl', 115, 7); a.stairs(118, 4); a.spikes(122, 4); a.foe('goat', 130); a.tunnel(126, 2, { pop: true });
    a.pit(135, 13); a.plat(134, 10, 3); a.plat(139, 7, 3); a.plat(144, 10, 3);
    a.q(151, 9, 'magnet'); a.foe('runner', 153); a.foe('owl', 156, 8); a.spikes(160, 2); a.q(163, 9, 'shield'); a.stairs(166, 6);
  }),
  () => build(210, 'Game Day', 'gameday', a => {
    a.foe('tiger', 8); a.foe('pirate', 11); a.foe('runner', 14); a.q(16, 9, 'football'); a.pit(20, 4); a.coins(20, 9, 4); a.spikes(27, 3); a.foe('owl2', 29, 8);
    a.plat(33, 10, 2); a.pit(35, 10); a.mover(36, 10, 2, 'x', 6, 1.8); a.cp(48);
    a.q(50, 9, 'shield'); a.block(52, 2, 3); a.spikes(54, 3); a.block(57, 2, 3); a.spikes(59, 3); a.block(62, 2, 3); a.coins(54, 8, 3); a.coins(59, 8, 3);
    a.foe('goat', 68); a.foe('owl', 70, 9); a.foe('owl3', 74, 7); a.q(76, 9, 'stampede'); a.foe('knight', 78); a.pit(80, 3);
    a.stairs(84, 4); a.pit(88, 4); a.stairs(92, 4, -1); a.foe('cane', 99); a.q(101, 9, 'hooves'); a.q(102, 9, 'multi'); a.foe('knight', 104); a.tunnel(96, 2, { pop: true });
    a.pit(108, 14); a.mover(109, 13, 2, 'y', -4, 1.3); a.plat(113, 8, 2); a.mover(116, 8, 2, 'x', 3, 1.5); a.cp(125);
    a.spikes(129, 2); a.foe('wave', 133); a.spikes(136, 2); a.foe('owl2', 138, 8); a.foe('runner', 142); a.pit(146, 3);
    a.pit(152, 14); a.plat(151, 10, 3); a.plat(156, 7, 3); a.plat(161, 4, 3); a.q(162, 1, 'heart');
    a.q(168, 9, 'magnet'); a.foe('tiger', 171); a.foe('goat', 174); a.foe('knight', 177); a.foe('owl', 181, 8); a.spikes(184, 2); a.stairs(188, 7);
  })
];
