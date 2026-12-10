"use strict";
/* Ground and block art, painted once per theme into small sprites. */
const TILECACHE = {};
function paintGround(th, v, top) {
  const S = mk(T, T + 10), g = S.g; g.translate(0, 10);
  g.fillStyle = vgrad(g, 0, T, top ? [th.dirt[0], th.dirt[1]] : [th.dirt[1], th.dirt[2]]); g.fillRect(0, 0, T, T);
  // pebbles and soil flecks
  for (let i = 0; i < 5; i++) {
    const x = rnd(v * 9 + i) * 28 + 2, y = (top ? 15 : 3) + rnd(v * 5 + i + 20) * (top ? 16 : 28), w = 3 + rnd(v + i * 3) * 5;
    rrect(g, x, y, w, w * 0.6, 2); fs(g, i % 2 ? 'rgba(255,255,255,.13)' : 'rgba(0,0,0,.16)');
  }
  if (top) {
    // grass cap with a scalloped lower edge that tiles every 12px
    g.beginPath(); g.moveTo(0, 0); g.lineTo(T, 0); g.lineTo(T, 9);
    for (let k = 2; k >= 0; k--) g.quadraticCurveTo(k * 12 + 6, 17 + ((k + v) % 2) * 2, k * 12, 9);
    g.closePath(); fs(g, th.grass[2]);
    g.beginPath(); g.moveTo(0, -1); g.lineTo(T, -1); g.lineTo(T, 7);
    for (let k = 2; k >= 0; k--) g.quadraticCurveTo(k * 12 + 6, 14 + ((k + v) % 2) * 2, k * 12, 7);
    g.closePath(); fs(g, th.grass[1]);
    g.fillStyle = th.grass[0]; g.fillRect(0, -1, T, 4);
    // blades standing above the turf
    for (let i = 0; i < 5; i++) {
      const x = 2 + i * 7 + rnd(v * 3 + i) * 3, h = 4 + rnd(v * 7 + i) * 5, lean = (rnd(v + i * 11) - 0.5) * 5;
      poly(g, [[x, 0], [x + 3.4, 0], [x + 1.7 + lean, -h]]); fs(g, i % 2 ? th.grass[0] : th.grass[1]);
    }
  }
  return S;
}
function paintEdge(th, left) { // shaded side where the ground drops into a pit
  const S = mk(T, T), g = S.g, gr = g.createLinearGradient(left ? 0 : T, 0, left ? 10 : T - 10, 0);
  gr.addColorStop(0, 'rgba(0,0,0,.38)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, T, T);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(left ? 0 : T - 1.5, 0, 1.5, T);
  return S;
}
function block(base, hi, lo, deco) {
  const S = mk(T, T), g = S.g;
  rrect(g, 0.75, 0.75, T - 1.5, T - 1.5, 4); fs(g, vgrad(g, 0, T, [hi, base, lo]));
  g.save(); rrect(g, 0.75, 0.75, T - 1.5, T - 1.5, 4); g.clip(); deco(g); g.restore();
  rrect(g, 0.75, 0.75, T - 1.5, T - 1.5, 4); fs(g, null, 'rgba(20,14,8,.8)', 1.5);
  return S;
}
function rivets(g, col) { [[5.5, 5.5], [T - 5.5, 5.5], [5.5, T - 5.5], [T - 5.5, T - 5.5]].forEach(p => { circ(g, p[0], p[1], 1.9); fs(g, col); circ(g, p[0] - 0.5, p[1] - 0.5, 0.8); fs(g, 'rgba(255,255,255,.6)'); }); }
function starPath(g, cx, cy, R, r, n) { g.beginPath(); for (let i = 0; i < (n || 5) * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / (n || 5), q = i % 2 ? r : R; g.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } g.closePath(); }

function buildTiles(name, accent) {
  const key = name + (accent || '');
  if (TILECACHE[key]) return TILECACHE[key];
  const th = THEMES[name], S = { top: [], inner: [], edgeL: paintEdge(th, true), edgeR: paintEdge(th, false) };
  for (let v = 0; v < 3; v++) { S.top.push(paintGround(th, v, true)); S.inner.push(paintGround(th, v + 3, false)); }
  const bc = accent || THEMES[name].brick || '#0a6b4b';
  S.brick = block(bc, shade(bc, 0.22), shade(bc, -0.32), g => {
    g.strokeStyle = C.gold; g.lineWidth = 1.6; g.globalAlpha = 0.95; g.beginPath();
    g.moveTo(0, 12.5); g.lineTo(T, 12.5); g.moveTo(0, 24); g.lineTo(T, 24);
    g.moveTo(18, 0); g.lineTo(18, 12.5); g.moveTo(8, 12.5); g.lineTo(8, 24); g.moveTo(27, 12.5); g.lineTo(27, 24); g.moveTo(18, 24); g.lineTo(18, T); g.stroke();
    g.globalAlpha = 1; g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(0, 1.5, T, 2.5); g.fillRect(0, 14, T, 2); g.fillRect(0, 25.5, T, 2);
    g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, 9.5, T, 2.2); g.fillRect(0, 21, T, 2.2); g.fillRect(0, T - 4, T, 3);
  });
  S.stone = block('#d9d3c3', '#f1ecdf', '#aaa391', g => {
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(3, 3, T - 6, 3); g.fillRect(3, 3, 3, T - 6);
    g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(3, T - 6, T - 6, 3); g.fillRect(T - 6, 3, 3, T - 6);
    for (let i = 0; i < 6; i++) { circ(g, 8 + rnd(i + 900) * 20, 9 + rnd(i + 910) * 19, 0.9 + rnd(i + 920)); fs(g, 'rgba(90,80,60,.22)'); }
  });
  S.prize = block('#f3b72c', '#ffe27a', '#c9801a', g => {
    g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(3, 3, T - 6, 2.5); g.fillRect(3, 3, 2.5, T - 6);
    g.fillStyle = 'rgba(120,60,0,.3)'; g.fillRect(3, T - 5.5, T - 6, 2.5); g.fillRect(T - 5.5, 3, 2.5, T - 6);
    rivets(g, '#9a5a10');
    g.font = '900 25px "Arial Black", "Trebuchet MS", sans-serif'; g.textAlign = 'center';
    g.fillStyle = '#8a4a0c'; g.fillText('?', T / 2 + 1.2, 27.7); g.fillStyle = '#fffdf0'; g.fillText('?', T / 2, 26.5);
  });
  S.power = block('#f7f1dd', '#ffffff', '#cfc7aa', g => {
    rrect(g, 3, 3, T - 6, T - 6, 3); fs(g, null, C.brgold, 2.4); rivets(g, C.green);
    starPath(g, T / 2, T / 2 + 0.5, 10.5, 4.6); fs(g, vgrad(g, 8, 28, ['#19a274', C.green]), C.dkgreen, 1.4);
    starPath(g, T / 2 - 1, T / 2 - 1.5, 4, 1.8); fs(g, 'rgba(255,255,255,.55)');
  });
  S.used = block('#a58a63', '#bda27a', '#7c6645', g => {
    g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(3, 3, T - 6, 2.5); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(3, T - 5.5, T - 6, 2.5); rivets(g, '#5f4d33');
  });
  // steel spikes on a base plate
  const sp = mk(T, T), g = sp.g;
  for (let i = 0; i < 3; i++) {
    const x = i * 12, gr = g.createLinearGradient(x, 0, x + 12, 0); gr.addColorStop(0, '#f4f7fa'); gr.addColorStop(0.5, '#b9c4ce'); gr.addColorStop(1, '#6f7c88');
    poly(g, [[x + 0.8, T - 4], [x + 6, 11], [x + 11.2, T - 4]]); fs(g, gr, '#2c3640', 1.4);
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 4.6, T - 8); g.lineTo(x + 6, 15); g.stroke();
  }
  rrect(g, 0, T - 5, T, 5, 1.5); fs(g, '#59636d', '#2c3640', 1.2);
  S.spikes = sp;
  S.tunTop = paintTunnel(true); S.tunBody = paintTunnel(false);
  return (TILECACHE[key] = S);
}

/* draw one tile at pixel x,y (world coordinates) */
function drawTile(S, ch, c, r, x, y, L) {
  const at = (cc, rr) => (rr < 0 || rr >= ROWS || cc < 0 || cc >= L.W) ? '#' : L.g[rr][cc];
  if (ch === '#') {
    const top = r === 0 || L.g[r - 1][c] !== '#', v = (c * 7 + r * 3) % 3, sp = top ? S.top[v] : S.inner[v];
    ctx.drawImage(sp.c, x, y - 10, T, T + 10);
    if (at(c - 1, r) !== '#') ctx.drawImage(S.edgeL.c, x, y, T, T);
    if (at(c + 1, r) !== '#') ctx.drawImage(S.edgeR.c, x, y, T, T);
  } else if (ch === 'B') ctx.drawImage(S.brick.c, x, y, T, T);
  else if (ch === 'X') ctx.drawImage(S.stone.c, x, y, T, T);
  else if (ch === 'U') ctx.drawImage(S.used.c, x, y, T, T);
  else if (ch === '^') ctx.drawImage(S.spikes.c, x, y, T, T);
  else if (ch === '[') ctx.drawImage(S.tunTop.c, x - 3, y, 2 * T + 6, T);
  else if (ch === '{') ctx.drawImage(S.tunBody.c, x - 3, y, 2 * T + 6, T);
}

/* small flowers, tufts and stones scattered on open turf (chosen by column so they never flicker) */
function drawDeco(c, x, y, th, tick) {
  const k = rnd(c * 13.7 + 2);
  if (k > 0.42 || th.noDeco) return;
  const px = x + 8 + rnd(c * 3.1) * 20, sway = Math.sin(tick * 0.04 + c) * 1.2;
  if (k < 0.2) { // flower
    ctx.strokeStyle = th.grass[2]; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(px, y + 1); ctx.quadraticCurveTo(px + sway * 0.5, y - 5, px + sway, y - 10); ctx.stroke();
    const col = k < 0.07 ? '#ffffff' : k < 0.14 ? C.brgold : '#ffc2d6';
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + 0.3; circ(ctx, px + sway + Math.cos(a) * 3, y - 10 + Math.sin(a) * 3, 2.3); fs(ctx, col); }
    circ(ctx, px + sway, y - 10, 1.9); fs(ctx, k < 0.14 && k >= 0.07 ? '#8a5a12' : '#f2b21c');
  } else if (k < 0.34) { // tall tuft
    for (let i = -1; i <= 1; i++) { poly(ctx, [[px + i * 3 - 1.6, y + 1], [px + i * 3 + 1.6, y + 1], [px + i * 4.5 + sway, y - 8 - (i === 0 ? 4 : 0)]]); fs(ctx, i === 0 ? th.grass[0] : th.grass[1]); }
  } else { // stone
    ell(ctx, px, y - 1, 5.5, 3.6); fs(ctx, '#b9bdb6', 'rgba(30,24,18,.7)', 1.2); ell(ctx, px - 1.5, y - 2.4, 2.2, 1); fs(ctx, 'rgba(255,255,255,.6)');
  }
}

/* Campus storm tunnel: ribbed green steel with a riveted gold collar. Drawn 2 tiles wide (plus a 3px lip each side). */
function paintTunnel(top) {
  const W2 = 2 * T + 6, S = mk(W2, T), g = S.g, body = g.createLinearGradient(6, 0, W2 - 6, 0);
  body.addColorStop(0, '#04402c'); body.addColorStop(0.25, '#19a274'); body.addColorStop(0.45, '#0d7a56'); body.addColorStop(1, '#03301f');
  g.fillStyle = body; g.fillRect(7, 0, W2 - 14, T);
  g.strokeStyle = 'rgba(0,25,16,.45)'; g.lineWidth = 1.6; for (let y = top ? 24 : 4; y < T; y += 9) { g.beginPath(); g.moveTo(7, y); g.lineTo(W2 - 7, y); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1; for (let y = top ? 26 : 6; y < T; y += 9) { g.beginPath(); g.moveTo(14, y); g.lineTo(30, y); g.stroke(); }
  g.strokeStyle = 'rgba(20,14,8,.85)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(7, 0); g.lineTo(7, T); g.moveTo(W2 - 7, 0); g.lineTo(W2 - 7, T); g.stroke();
  if (top) {
    const col = g.createLinearGradient(0, 0, W2, 0); col.addColorStop(0, '#9a6f14'); col.addColorStop(0.28, '#ffe27a'); col.addColorStop(0.5, '#e9b93a'); col.addColorStop(1, '#7a540c');
    rrect(g, 0.75, 0.75, W2 - 1.5, 19, 4); fs(g, col, 'rgba(20,14,8,.85)', 1.5);
    g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(4, 3, W2 - 8, 2);
    ell(g, W2 / 2, 5.5, W2 / 2 - 9, 3.6); fs(g, '#06140e');
    for (let i = 0; i < 6; i++) { circ(g, 9 + i * (W2 - 18) / 5, 14, 1.8); fs(g, '#00402c'); circ(g, 8.5 + i * (W2 - 18) / 5, 13.5, 0.7); fs(g, 'rgba(255,255,255,.6)'); }
  }
  return S;
}
