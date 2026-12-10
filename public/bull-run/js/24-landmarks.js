"use strict";
/* The distant skyline: stylised silhouettes of historic Tampa landmarks, tinted by each level's colours. */
function paintLandmarks(g, th, base) {
  const A = th.far[0], B = th.far[1], D = th.far[2], hi = 'rgba(255,255,255,.3)', lo = 'rgba(0,0,0,.2)', lit = !!th.windows;
  const win = (x, y, w, h, k) => { g.fillStyle = lit ? (rnd(k) > 0.35 ? '#f6cf6a' : 'rgba(0,0,0,.3)') : 'rgba(0,25,55,.25)'; g.fillRect(x, y, w, h); };
  const box = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); g.fillStyle = hi; g.fillRect(x, y, 2.5, h); g.fillStyle = lo; g.fillRect(x + w - 3, y, 3, h); };
  // low filler blocks so the landmarks stand above an ordinary downtown
  for (let i = 0; i < 34; i++) {
    const w = 28 + rnd(i) * 34, h = 24 + rnd(i + 7) * 40, x0 = i * 57 + rnd(i + 20) * 18;
    wrapDraw(x0 + w / 2, w / 2 + 2, cx => { box(cx - w / 2, base - h, w, h + 60, th.far[i % 3]); for (let y = base - h + 6; y < base - 6; y += 9) for (let x = cx - w / 2 + 5; x < cx + w / 2 - 6; x += 8) win(x, y, 4, 5, i * 31 + x + y); });
  }
  // 1. Plant Hall (University of Tampa): long veranda and silver minarets with crescent finials
  const minaret = (x, top, s) => {
    box(x - 4 * s, top, 8 * s, base - top, A); g.fillStyle = D; g.fillRect(x - 6.5 * s, top - 2, 13 * s, 4);
    g.beginPath(); g.moveTo(x - 5 * s, top - 2); g.bezierCurveTo(x - 12 * s, top - 13 * s, x - 3 * s, top - 19 * s, x, top - 27 * s); g.bezierCurveTo(x + 3 * s, top - 19 * s, x + 12 * s, top - 13 * s, x + 5 * s, top - 2); g.closePath(); fs(g, A); fs(g, hi);
    g.strokeStyle = D; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, top - 27 * s); g.lineTo(x, top - 36 * s); g.stroke();
    g.beginPath(); g.arc(x, top - 39 * s, 3 * s, 0.6, Math.PI * 2 - 0.9); g.stroke();
  };
  (x0 => {
    box(x0, base - 48, 250, 60, B); g.fillStyle = D; g.fillRect(x0 - 3, base - 52, 256, 5);
    for (let k = 0; k < 15; k++) { const ax = x0 + 12 + k * 16.2; g.fillStyle = hi; g.beginPath(); g.moveTo(ax - 5, base - 4); g.lineTo(ax - 5, base - 18); g.arc(ax, base - 18, 5, Math.PI, 0); g.lineTo(ax + 5, base - 4); g.closePath(); g.fill(); win(ax - 2, base - 42, 4, 8, k + 300); }
    [[0, 92, 1], [62, 80, 0.85], [125, 104, 1.15], [188, 80, 0.85], [250, 92, 1]].forEach(m => minaret(x0 + m[0], base - m[1], m[2]));
  })(120);
  // 2. Sulphur Springs Water Tower: tall white shaft with a castle-like crown
  (x => {
    box(x - 16, base - 14, 32, 20, D); box(x - 12, base - 128, 24, 116, A); g.fillStyle = hi; g.fillRect(x - 12, base - 128, 24, 116);
    box(x - 17, base - 166, 34, 40, A); g.fillStyle = hi; g.fillRect(x - 17, base - 166, 34, 40);
    g.fillStyle = D; g.fillRect(x - 18, base - 128, 36, 3); for (let k = 0; k < 6; k++) g.fillRect(x - 17 + k * 6.2, base - 171, 3.6, 6);
    for (let k = 0; k < 4; k++) { win(x - 12 + k * 7.4, base - 158, 2.6, 16, 5); if (k < 3) win(x - 7 + k * 6, base - 100 + k * 26, 2.4, 10, 5); }
    g.strokeStyle = lo; g.lineWidth = 1; g.beginPath(); for (let k = 1; k < 4; k++) { g.moveTo(x - 12 + k * 6, base - 126); g.lineTo(x - 12 + k * 6, base - 14); } g.stroke();
  })(470);
  // 3. Rivergate Tower: the round downtown high-rise
  (x => {
    const gr = g.createLinearGradient(x - 24, 0, x + 24, 0); gr.addColorStop(0, D); gr.addColorStop(0.35, A); gr.addColorStop(1, D);
    g.fillStyle = gr; g.fillRect(x - 24, base - 178, 48, 190); ell(g, x, base - 178, 24, 4); fs(g, A); fs(g, hi);
    for (let y = base - 168; y < base - 4; y += 8) for (let k = -4; k <= 4; k++) win(x + Math.sin(k * 0.36) * 22 - 1.5, y, 3, 4.5, y + k * 3);
  })(620);
  // 4. Tampa Theatre: blade sign and marquee
  (x => {
    box(x - 38, base - 96, 76, 110, B); g.fillStyle = D; g.fillRect(x - 40, base - 100, 80, 5);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) win(x - 28 + k * 16, base - 88 + r * 20, 7, 11, r * 9 + k + 60);
    box(x - 56, base - 134, 15, 92, D); g.fillStyle = lit ? '#ffe9a6' : '#fffdf2'; g.font = '900 12px "Arial Black", sans-serif'; g.textAlign = 'center';
    'TAMPA'.split('').forEach((ch, i) => g.fillText(ch, x - 48.5, base - 118 + i * 16));
    poly(g, [[x - 42, base - 24], [x + 26, base - 24], [x + 20, base - 14], [x - 36, base - 14]]); fs(g, D);
    g.fillStyle = lit ? '#ffe9a6' : hi; for (let k = 0; k < 9; k++) g.fillRect(x - 36 + k * 7, base - 21, 3, 3);
  })(1330);
  // 5. Old City Hall: stepped clock tower
  (x => {
    box(x - 34, base - 74, 68, 90, A); for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) win(x - 28 + k * 12.5, base - 66 + r * 20, 5, 11, r * 7 + k + 90);
    box(x - 13, base - 124, 26, 52, B); box(x - 9, base - 150, 18, 28, A); g.fillStyle = D; g.fillRect(x - 15, base - 126, 30, 4); g.fillRect(x - 11, base - 152, 22, 4);
    circ(g, x, base - 108, 6.5); fs(g, lit ? '#ffe9a6' : '#fffdf2', D, 1.5); g.strokeStyle = D; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, base - 108); g.lineTo(x, base - 112.5); g.moveTo(x, base - 108); g.lineTo(x + 3, base - 107); g.stroke();
    g.beginPath(); g.arc(x, base - 152, 8, Math.PI, 0); fs(g, B); fs(g, hi); g.strokeStyle = D; g.beginPath(); g.moveTo(x, base - 160); g.lineTo(x, base - 176); g.stroke(); g.fillStyle = D; g.fillRect(x, base - 176, 9, 5);
  })(1480);
  // 6. Ybor City: brick storefronts with iron balconies and globe street lamps
  (x0 => {
    [[0, 58, D], [64, 50, B], [126, 62, D], [192, 52, B]].forEach((b, i) => {
      const x = x0 + b[0]; box(x, base - b[1], 60, b[1] + 12, b[2]); g.fillStyle = A; g.fillRect(x - 2, base - b[1] - 4, 64, 5); for (let k = 0; k < 7; k++) g.fillRect(x + 1 + k * 9, base - b[1] + 1, 5, 3);
      for (let k = 0; k < 3; k++) { const wx = x + 10 + k * 17; g.fillStyle = lit && rnd(i * 5 + k) > 0.3 ? '#f6cf6a' : 'rgba(0,25,55,.3)'; g.beginPath(); g.moveTo(wx, base - b[1] + 28); g.lineTo(wx, base - b[1] + 14); g.arc(wx + 3.5, base - b[1] + 14, 3.5, Math.PI, 0); g.lineTo(wx + 7, base - b[1] + 28); g.closePath(); g.fill(); }
      g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x - 3, base - b[1] + 31); g.lineTo(x + 63, base - b[1] + 31); g.moveTo(x - 3, base - b[1] + 24); g.lineTo(x + 63, base - b[1] + 24); for (let k = 0; k <= 11; k++) { g.moveTo(x - 3 + k * 6, base - b[1] + 24); g.lineTo(x - 3 + k * 6, base - b[1] + 31); } g.stroke();
      poly(g, [[x + 6, base - 14], [x + 54, base - 14], [x + 58, base - 8], [x + 2, base - 8]]); fs(g, i % 2 ? '#9a3f38' : A);
    });
    [x0 - 12, x0 + 124, x0 + 262].forEach(lx => { g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(lx, base + 6); g.lineTo(lx, base - 30); g.moveTo(lx - 7, base - 27); g.lineTo(lx + 7, base - 27); g.stroke(); [[-7, -29], [7, -29], [0, -33], [-3.5, -31], [3.5, -31]].forEach(q => { circ(g, lx + q[0], base + q[1], 2.4); fs(g, lit ? '#fff3b8' : '#fffdf2'); }); });
  })(1630);
}
