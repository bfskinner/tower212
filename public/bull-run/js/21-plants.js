"use strict";
/* Scenery pieces painted into the background layers: palms, oaks, bushes, lamp posts. */
function qpt(t, a, b, c) { const u = 1 - t; return u * u * a + 2 * u * t * b + t * t * c; }

function drawFrond(g, ox, oy, ang, len, col, hi) {
  const tx = ox + Math.cos(ang) * len, ty = oy + Math.sin(ang) * len * 0.55 + len * 0.42;
  const cx = ox + Math.cos(ang) * len * 0.55, cy = oy + Math.sin(ang) * len * 0.8 - len * 0.16;
  g.beginPath(); g.moveTo(ox, oy); g.quadraticCurveTo(cx, cy, tx, ty);
  g.quadraticCurveTo(cx - Math.cos(ang) * len * 0.1, cy + len * 0.34, ox, oy); g.closePath(); fs(g, col);
  // leaflet notches along the lower edge
  g.strokeStyle = col; g.lineWidth = Math.max(1, len * 0.035); g.beginPath();
  for (let i = 2; i <= 9; i++) {
    const t = i / 10, px = qpt(t, ox, cx, tx), py = qpt(t, oy, cy, ty);
    g.moveTo(px, py); g.lineTo(px - Math.cos(ang) * len * 0.05, py + len * (0.2 - Math.abs(t - 0.5) * 0.18));
  }
  g.stroke();
  if (hi) { g.strokeStyle = hi; g.lineWidth = Math.max(0.8, len * 0.025); g.beginPath(); g.moveTo(ox, oy); g.quadraticCurveTo(cx, cy, tx, ty); g.stroke(); }
}

/* flat = a single silhouette colour for distant layers */
function drawPalm(g, x, by, h, lean, th, seed, flat) {
  const tx = x + lean, ty = by - h, cx = x + lean * 0.15, cy = by - h * 0.55, Lp = [], Rp = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12, px = qpt(t, x, cx, tx), py = qpt(t, by, cy, ty), w = lerp(h * 0.05, h * 0.026, t) + (i === 0 ? h * 0.02 : 0);
    Lp.push([px - w, py]); Rp.unshift([px + w, py]);
  }
  poly(g, Lp.concat(Rp));
  if (flat) fs(g, flat);
  else {
    const gr = g.createLinearGradient(x - 6, 0, x + 8, 0); gr.addColorStop(0, th.trunk[0]); gr.addColorStop(1, th.trunk[1]); fs(g, gr);
    g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 1.2; g.beginPath();
    for (let i = 1; i < 12; i++) { const t = i / 12, px = qpt(t, x, cx, tx), py = qpt(t, by, cy, ty), w = lerp(h * 0.05, h * 0.026, t); g.moveTo(px - w, py + 1); g.quadraticCurveTo(px, py + 3, px + w, py - 1); }
    g.stroke();
  }
  const n = 9, len = h * 0.46;
  const order = [0, 8, 1, 7, 2, 6, 3, 5, 4];
  order.forEach((k, idx) => {
    const a = -Math.PI / 2 + (k - 4) * 0.5 + (rnd(seed + k) - 0.5) * 0.2, l = len * (0.82 + rnd(seed + k * 3) * 0.3);
    const col = flat || (idx < 4 ? th.leaf[1] : th.leaf[0]);
    drawFrond(g, tx, ty, a, l, col, flat ? null : (idx >= 5 ? th.leaf[2] : null));
  });
  if (!flat) { circ(g, tx - 2, ty + 3, h * 0.03); fs(g, th.trunk[1]); circ(g, tx + 3, ty + 4, h * 0.028); fs(g, th.trunk[1]); }
}

function drawOak(g, x, by, r, th, seed, flat) {
  rrect(g, x - r * 0.13, by - r * 1.1, r * 0.26, r * 1.15, 2); fs(g, flat || th.trunk[1]);
  const blobs = [[0, -1.55, 0.95], [-0.75, -1.25, 0.7], [0.78, -1.2, 0.72], [-0.35, -1.95, 0.62], [0.42, -1.98, 0.6], [0, -1.15, 0.8]];
  blobs.forEach(b => { circ(g, x + b[0] * r, by + b[1] * r, b[2] * r); fs(g, flat || th.leaf[1]); });
  if (flat) return;
  blobs.forEach((b, i) => { circ(g, x + b[0] * r - r * 0.09, by + b[1] * r - r * 0.12, b[2] * r * 0.82); fs(g, th.leaf[0]); });
  g.fillStyle = th.leaf[2]; g.globalAlpha = 0.55;
  for (let i = 0; i < 7; i++) { ell(g, x + (rnd(seed + i) - 0.55) * r * 1.5, by - r * (1.35 + rnd(seed + i + 9) * 0.95), r * 0.22, r * 0.11, -0.4); g.fill(); }
  g.globalAlpha = 1;
}

function drawBush(g, x, by, r, th, seed, flower) {
  const pts = [[-1, 0, 0.62], [-0.35, -0.32, 0.78], [0.45, -0.28, 0.74], [1.05, 0.02, 0.58]];
  pts.forEach(b => { circ(g, x + b[0] * r, by + b[1] * r - r * 0.35, b[2] * r); fs(g, th.leaf[1]); });
  pts.forEach(b => { circ(g, x + b[0] * r - r * 0.08, by + b[1] * r - r * 0.47, b[2] * r * 0.8); fs(g, th.leaf[0]); });
  g.fillStyle = th.leaf[2]; g.globalAlpha = 0.5;
  for (let i = 0; i < 4; i++) { ell(g, x + (rnd(seed + i) - 0.5) * r * 1.8, by - r * (0.5 + rnd(seed + i + 4) * 0.5), r * 0.2, r * 0.1, -0.4); g.fill(); }
  g.globalAlpha = 1;
  if (flower) for (let i = 0; i < 5; i++) { circ(g, x + (rnd(seed + i * 2) - 0.5) * r * 2, by - r * (0.25 + rnd(seed + i * 5) * 0.8), 1.8); fs(g, i % 2 ? '#fff6c9' : '#ffd0e0'); }
}

function drawLamp(g, x, by, h, th, lit) {
  g.strokeStyle = '#1d2a2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, by); g.lineTo(x, by - h); g.stroke();
  rrect(g, x - 4, by - 5, 8, 5, 1); fs(g, '#1d2a2a');
  g.lineWidth = 2; g.beginPath(); g.moveTo(x, by - h * 0.78); g.lineTo(x + 20, by - h * 0.78); g.moveTo(x, by - h * 0.9); g.lineTo(x - 20, by - h * 0.9); g.stroke();
  // green and gold banners
  poly(g, [[x + 4, by - h * 0.78], [x + 19, by - h * 0.78], [x + 19, by - h * 0.78 + 30], [x + 11.5, by - h * 0.78 + 24], [x + 4, by - h * 0.78 + 30]]); fs(g, C.green);
  rrect(g, x + 4, by - h * 0.78 + 5, 15, 4, 0); fs(g, C.gold);
  poly(g, [[x - 19, by - h * 0.9], [x - 4, by - h * 0.9], [x - 4, by - h * 0.9 + 30], [x - 11.5, by - h * 0.9 + 24], [x - 19, by - h * 0.9 + 30]]); fs(g, C.gold);
  rrect(g, x - 19, by - h * 0.9 + 5, 15, 4, 0); fs(g, C.green);
  // lantern
  if (lit) { const gl = g.createRadialGradient(x, by - h - 6, 1, x, by - h - 6, 46); gl.addColorStop(0, 'rgba(255,236,160,.75)'); gl.addColorStop(1, 'rgba(255,236,160,0)'); circ(g, x, by - h - 6, 46); fs(g, gl); }
  rrect(g, x - 6, by - h - 13, 12, 14, 3); fs(g, lit ? '#fff3b8' : '#e9eef0', '#1d2a2a', 1.5);
  poly(g, [[x - 8, by - h - 13], [x + 8, by - h - 13], [x, by - h - 20]]); fs(g, '#1d2a2a');
}
