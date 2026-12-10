"use strict";
/* Five more worlds: cave, underground, underwater, sky and desert. Each has its own colours and its own three painted layers. */
Object.assign(THEMES, {
  cave: { bg: 'cave', sky: ['#120d1c', '#231a33', '#3a2b4d'], sun: null, cloud: ['#000', '#000'], cloudAlpha: 0,
    far: ['#2c2140', '#251b37', '#1e162d'], farLine: '#2c2140', mid: ['#3d2f55', '#2a2040'], near: ['#241a35', '#150f20'],
    leaf: ['#3f7f63', '#245c45', '#6cc788'], trunk: ['#3a2d22', '#231a14'],
    grass: ['#8fa0a8', '#66757e', '#465158'], dirt: ['#5e5a6b', '#46425a', '#2f2b40'], pit: '5,3,12', lamp: false, noDeco: true, brick: '#5a4a7a' },
  under: { bg: 'under', sky: ['#0d1418', '#182428', '#24363a'], sun: null, cloud: ['#000', '#000'], cloudAlpha: 0,
    far: ['#1f3034', '#1a292c', '#152124'], farLine: '#1f3034', mid: ['#2f4a4a', '#213636'], near: ['#16282a', '#0c1719'],
    leaf: ['#245c45', '#173f30', '#3f7f63'], trunk: ['#3a2d22', '#231a14'],
    grass: ['#9aa7a0', '#6f7d76', '#4b5751'], dirt: ['#6b5a4c', '#52443a', '#3a2f28'], pit: '2,6,8', lamp: false, noDeco: true, brick: '#8a5a3a' },
  water: { bg: 'water', water: true, sky: ['#0b4f8a', '#0e6fa8', '#18a0b8'], sun: null, cloud: ['#000', '#000'], cloudAlpha: 0,
    far: ['#0d5f95', '#0b5486', '#094877'], farLine: '#0d5f95', mid: ['#0f7a8c', '#0b5f72'], near: ['#0a5568', '#063c4c'],
    leaf: ['#1f9a6a', '#147a52', '#56d39a'], trunk: ['#3a2d22', '#231a14'],
    grass: ['#f3e2a6', '#e0c880', '#c2a55e'], dirt: ['#d9bf7a', '#b99a58', '#93783f'], pit: '3,25,45', lamp: false, noDeco: true, brick: '#e0627a' },
  sky: { bg: 'sky', sky: ['#2a6fd8', '#6fb6f5', '#e6f6ff'], sun: { x: 760, y: 90, r: 38, core: '#fffbe0', glow: '255,246,190' }, cloud: ['#ffffff', '#cfe2f5'], cloudAlpha: 0.9, cloudCount: 6,
    far: ['#d6e9fa', '#c4ddf4', '#b3d1ee'], farLine: '#d6e9fa', mid: ['#ffffff', '#d5e6f6'], near: ['#ffffff', '#c2d9ee'],
    leaf: ['#2f9257', '#1f6f43', '#6cc788'], trunk: ['#8a6846', '#5f452d'],
    grass: ['#ffffff', '#e6f1fb', '#c3d8ec'], dirt: ['#dcebf8', '#bcd3ea', '#9cbbdc'], pit: '150,190,230', lamp: false, noDeco: true, brick: '#f2f7fc' },
  desert: { bg: 'desert', sky: ['#f08a3c', '#f7b55e', '#fde3a4'], sun: { x: 720, y: 140, r: 46, core: '#fff6cf', glow: '255,220,150' }, cloud: ['#fff1d8', '#f2c79a'], cloudAlpha: 0.7, cloudCount: 4,
    far: ['#c9764a', '#b9643f', '#a55536'], farLine: '#c9764a', mid: ['#e5a35e', '#cf8748'], near: ['#d18a48', '#a96532'],
    leaf: ['#4f9a55', '#2f6a45', '#8fc76a'], trunk: ['#8a6846', '#5f452d'],
    grass: ['#f6d58c', '#e8bd6c', '#cf9c4e'], dirt: ['#dba65e', '#bd8644', '#96652f'], pit: '70,35,15', lamp: false, noDeco: true, brick: '#c2622e' }
});

function bgLayer(fn) { const L = mk(BGW, VH, BGS); fn(L.g); return L; }
function spikesRow(g, n, seedBase, yBase, hMin, hMax, wMin, wMax, down, col) {   // stalagmites (or stalactites when down) that tile across the layer
  g.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const x = (i + rnd(i + seedBase) * 0.7) * BGW / n, h = hMin + rnd(i + seedBase + 9) * (hMax - hMin), w = wMin + rnd(i + seedBase + 17) * (wMax - wMin);
    wrapDraw(x, w, px => { g.beginPath(); g.moveTo(px - w / 2, yBase); g.quadraticCurveTo(px - w * 0.12, yBase + (down ? h : -h) * 0.55, px, yBase + (down ? h : -h)); g.quadraticCurveTo(px + w * 0.12, yBase + (down ? h : -h) * 0.55, px + w / 2, yBase); g.closePath(); g.fill(); });
  }
}
function cactus(g, x, by, h, col, dark) {
  const w = h * 0.2;
  [[-1, 0.52, 0.3], [1, 0.4, 0.38]].forEach(a => { const ax = x + a[0] * w * 1.5, ay = by - h * a[1]; rrect(g, Math.min(x, ax) - (a[0] > 0 ? 0 : w * 0.35), ay, w * 1.5 + w * 0.35, w * 0.7, w * 0.35); fs(g, dark); rrect(g, ax - w * 0.35, ay - h * a[2], w * 0.7, h * a[2] + w * 0.6, w * 0.35); fs(g, dark); });
  rrect(g, x - w / 2, by - h, w, h + 4, w / 2); fs(g, col);
  g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x - w * 0.22, by - h + w * 0.4, w * 0.14, h - w * 0.6);
}
function cloudBank(g, y, r0, r1, seed, cols) {
  for (let i = 0; i < 46; i++) { const x = i * BGW / 46 + rnd(i + seed) * 30, r = r0 + rnd(i + seed + 5) * (r1 - r0); wrapDraw(x, r, px => { circ(g, px, y + rnd(i + seed + 11) * 26, r); fs(g, cols[0]); }); }
  g.fillStyle = vgrad(g, y, VH, [cols[0], cols[1]]); g.fillRect(0, y + 12, BGW, VH - y);
}
const BGX = {
  cave: {
    far: th => bgLayer(g => { spikesRow(g, 30, 1, 0, 60, 230, 40, 110, true, th.far[1]); spikesRow(g, 26, 40, VH, 120, 300, 60, 150, false, th.far[2]); }),
    mid: th => bgLayer(g => {
      spikesRow(g, 16, 80, 0, 90, 260, 50, 120, true, th.mid[1]); spikesRow(g, 14, 120, VH, 110, 250, 70, 160, false, th.mid[0]);
      for (let i = 0; i < 26; i++) { const x = rnd(i + 300) * BGW, y = 250 + rnd(i + 310) * 200, s = 5 + rnd(i + 320) * 9, c = i % 3 ? '#7fe3ff' : '#ffd86a';
        g.globalAlpha = 0.25; circ(g, x, y, s * 2.4); fs(g, c); g.globalAlpha = 0.95; poly(g, [[x, y - s * 1.5], [x + s * 0.6, y], [x, y + s * 0.7], [x - s * 0.6, y]]); fs(g, c); g.globalAlpha = 1; }
    }),
    near: th => bgLayer(g => { ridge(g, x => 462 - 10 * wave(x, 4, 2) - 6 * wave(x, 9, 1), VH); fs(g, vgrad(g, 440, VH, [th.near[0], th.near[1]])); spikesRow(g, 12, 200, 470, 30, 90, 30, 70, false, th.near[0]); spikesRow(g, 10, 240, 0, 40, 120, 30, 80, true, th.near[1]); })
  },
  under: {
    far: th => bgLayer(g => {
      g.fillStyle = th.far[0]; g.fillRect(0, 0, BGW, VH);
      g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 2; g.beginPath();
      for (let y = 0; y < VH; y += 30) { g.moveTo(0, y); g.lineTo(BGW, y); for (let x = (y / 30 % 2) * 32; x < BGW; x += 64) { g.moveTo(x, y); g.lineTo(x, y + 30); } }
      g.stroke();
      for (let i = 0; i < 8; i++) { const x = 120 + i * 240; g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.moveTo(x - 70, VH); g.lineTo(x - 70, 300); g.quadraticCurveTo(x, 210, x + 70, 300); g.lineTo(x + 70, VH); g.closePath(); g.fill(); }
    }),
    mid: th => bgLayer(g => {
      [[150, 14], [215, 9], [330, 18]].forEach((p, k) => { g.fillStyle = vgrad(g, p[0], p[0] + p[1], [th.mid[0], th.mid[1]]); g.fillRect(0, p[0], BGW, p[1]); for (let x = 60 + k * 50; x < BGW; x += 240) { g.fillStyle = th.mid[1]; g.fillRect(x, p[0] - 3, 12, p[1] + 6); } });
      for (let x = 90; x < BGW; x += 320) { g.fillStyle = vgrad(g, 0, VH, [th.mid[0], th.mid[1]]); g.fillRect(x, 0, 22, VH); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x + 3, 0, 4, VH);
        circ(g, x + 11, 120, 26); fs(g, 'rgba(255,214,120,.10)'); circ(g, x + 11, 120, 7); fs(g, '#ffd878'); }
    }),
    near: th => bgLayer(g => { ridge(g, x => 470 - 6 * wave(x, 6, 1) - 4 * wave(x, 13, 2), VH); fs(g, vgrad(g, 455, VH, [th.near[0], th.near[1]])); })
  },
  water: {
    far: th => bgLayer(g => {
      for (let i = 0; i < 9; i++) { const x = i * 213 + rnd(i + 3) * 80; g.fillStyle = 'rgba(255,255,255,.07)'; wrapDraw(x, 200, px => { poly(g, [[px - 20, 0], [px + 40, 0], [px + 150, VH], [px + 30, VH]]); g.fill(); }); }
      ridge(g, x => 400 - 40 * wave(x, 3, 1) - 22 * wave(x, 7, 2), VH); fs(g, th.far[1]); ridge(g, x => 430 - 24 * wave(x, 5, 4), VH); fs(g, th.far[2]);
    }),
    mid: th => bgLayer(g => {
      for (let i = 0; i < 34; i++) { const x = i * 57 + rnd(i + 30) * 30, h = 90 + rnd(i + 40) * 170; g.strokeStyle = i % 2 ? th.leaf[1] : th.leaf[0]; g.lineWidth = 7 + rnd(i + 50) * 6; g.lineCap = 'round';
        wrapDraw(x, 30, px => { g.beginPath(); g.moveTo(px, 470); for (let k = 1; k <= 6; k++) g.quadraticCurveTo(px + (k % 2 ? 16 : -16), 470 - h * (k - 0.5) / 6, px, 470 - h * k / 6); g.stroke(); }); }
      ridge(g, x => 440 - 14 * wave(x, 4, 2), VH); fs(g, vgrad(g, 420, VH, [th.mid[0], th.mid[1]]));
    }),
    near: th => bgLayer(g => {
      ridge(g, x => 464 - 8 * wave(x, 5, 1), VH); fs(g, vgrad(g, 450, VH, [th.near[0], th.near[1]]));
      for (let i = 0; i < 18; i++) { const x = i * 107 + rnd(i + 70) * 50, c = ['#ff7a8c', '#ffb14a', '#c77dff'][i % 3], r = 12 + rnd(i + 80) * 14;
        wrapDraw(x, 60, px => { for (let k = -2; k <= 2; k++) { g.strokeStyle = c; g.lineWidth = r * 0.42; g.lineCap = 'round'; g.beginPath(); g.moveTo(px, 468); g.quadraticCurveTo(px + k * r * 0.5, 468 - r, px + k * r * 0.9, 468 - r * (2.2 - Math.abs(k) * 0.35)); g.stroke(); } }); }
    })
  },
  sky: {
    far: th => bgLayer(g => { g.globalAlpha = 0.75; cloudBank(g, 380, 40, 90, 1, [th.far[0], th.far[2]]); g.globalAlpha = 1; }),
    mid: th => bgLayer(g => cloudBank(g, 440, 30, 70, 60, [th.mid[0], th.mid[1]])),
    near: th => bgLayer(g => cloudBank(g, 492, 26, 56, 120, [th.near[0], th.near[1]]))
  },
  desert: {
    far: th => bgLayer(g => {
      for (let i = 0; i < 7; i++) { const x = 140 + i * 275 + rnd(i + 5) * 60, w = 90 + rnd(i + 9) * 110, h = 70 + rnd(i + 13) * 110; g.fillStyle = i % 2 ? th.far[1] : th.far[2];
        wrapDraw(x, w, px => { poly(g, [[px - w * 0.62, 420], [px - w * 0.5, 420 - h * 0.35], [px - w * 0.42, 420 - h], [px + w * 0.4, 420 - h], [px + w * 0.5, 420 - h * 0.4], [px + w * 0.66, 420]]); g.fill(); g.fillStyle = 'rgba(255,220,170,.12)'; g.fillRect(px - w * 0.42, 420 - h, w * 0.82, 5); g.fillStyle = i % 2 ? th.far[1] : th.far[2]; }); }
      ridge(g, x => 410 - 8 * wave(x, 3, 1), VH); fs(g, th.far[0]);
    }),
    mid: th => bgLayer(g => {
      for (let i = 0; i < 12; i++) { const x = i * 160 + rnd(i + 40) * 90; wrapDraw(x, 50, px => cactus(g, px, 432 - 22 * wave(px, 2, 0.6), 50 + rnd(i + 44) * 46, '#5f9a5a', '#44794a')); }
      ridge(g, x => 426 - 22 * wave(x, 2, 0.6) - 9 * wave(x, 5, 2), VH); fs(g, vgrad(g, 400, 490, [th.mid[0], th.mid[1]]));
    }),
    near: th => bgLayer(g => {
      for (let i = 0; i < 6; i++) { const x = 110 + i * 320 + rnd(i + 90) * 80; wrapDraw(x, 70, px => cactus(g, px, 470, 110 + rnd(i + 95) * 60, '#3f8a52', '#2c6a40')); }
      ridge(g, x => 462 - 9 * wave(x, 3, 4) - 4 * wave(x, 8, 1), VH); fs(g, vgrad(g, 446, VH, [th.near[0], th.near[1]]));
      for (let i = 0; i < 16; i++) { const x = i * 120 + rnd(i + 130) * 70; ell(g, x, 470, 14 + rnd(i) * 12, 8); fs(g, 'rgba(110,60,30,.5)'); }
    })
  }
};

/* drawn over the world: water tint, light and bubbles; cave gloom */
function drawWorldFx(B, cam, tick) {
  const th = B.th;
  if (th.water) {
    ctx.fillStyle = 'rgba(10,90,150,.16)'; ctx.fillRect(0, 0, VW, VH);
    for (let i = 0; i < 6; i++) { const x = ((i * 190 + Math.sin(tick * 0.008 + i) * 40 - cam * 0.2) % 1140 + 1140) % 1140 - 90; ctx.fillStyle = 'rgba(255,255,255,.05)'; poly(ctx, [[x, 0], [x + 46, 0], [x + 170, VH], [x + 70, VH]]); ctx.fill(); }
    for (let i = 0; i < 26; i++) { const x = ((rnd(i + 600) * 1040 - cam * 0.5 + Math.sin(tick * 0.03 + i) * 8) % 1040 + 1040) % 1040 - 40, y = VH - ((tick * (0.6 + rnd(i + 610) * 0.9) + rnd(i + 620) * VH) % (VH + 30)); circ(ctx, x, y, 2 + rnd(i + 630) * 3.5); fs(ctx, 'rgba(255,255,255,.10)', 'rgba(235,250,255,.55)', 1); }
  }
  if (th.bg === 'cave' || th.bg === 'under') { const v = ctx.createRadialGradient(VW / 2, VH / 2, 220, VW / 2, VH / 2, 620); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); ctx.fillStyle = v; ctx.fillRect(0, 0, VW, VH); }
}
/* the brick-walled coin room under a tunnel */
function drawRoomBg(cam) {
  ctx.fillStyle = vgrad(ctx, 0, VH, ['#1b1626', '#0e0b16']); ctx.fillRect(0, 0, VW, VH);
  ctx.strokeStyle = 'rgba(255,255,255,.045)'; ctx.lineWidth = 2; ctx.beginPath();
  const off = -((cam * 0.5) % 72);
  for (let y = 0; y < VH; y += 36) { ctx.moveTo(0, y); ctx.lineTo(VW, y); for (let x = off + (y / 36 % 2) * 36 - 72; x < VW; x += 72) { ctx.moveTo(x, y); ctx.lineTo(x, y + 36); } }
  ctx.stroke();
}
