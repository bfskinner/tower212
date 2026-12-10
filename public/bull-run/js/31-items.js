"use strict";
/* Coins, prize blocks, power-up icons, the moving platform and the checkpoint pennant. */
const COINF = [];
(function buildCoins() {
  for (let k = 0; k < 16; k++) {
    const S = mk(28, 28), g = S.g, a = k / 16 * TAU, ws = Math.abs(Math.cos(a)), rx = Math.max(ws * 10.5, 1.5), off = Math.sin(a) * 1.7;
    ell(g, 14 + off, 14, rx + 0.6, 11); fs(g, '#a8650c', '#5a3404', 1.6);                 // edge of the coin
    const face = g.createLinearGradient(4, 3, 24, 25); face.addColorStop(0, '#fff3a6'); face.addColorStop(0.45, '#ffcf2e'); face.addColorStop(1, '#e89a10');
    ell(g, 14 - off, 14, rx, 10.5); fs(g, face, '#5a3404', 1.4);
    if (ws > 0.25) {
      ell(g, 14 - off, 14, rx * 0.74, 7.8); fs(g, null, 'rgba(160,90,0,.75)', 1.3);
      g.save(); g.translate(14 - off, 14.5); g.scale(ws, 1);
      starPath(g, 0, 0, 5.4, 2.3); fs(g, '#fff7c2', 'rgba(150,84,0,.9)', 1);
      g.restore();
      ell(g, 14 - off - rx * 0.42, 9, rx * 0.2, 2.6, -0.5); fs(g, 'rgba(255,255,255,.85)');
    }
    COINF.push(S);
  }
})();
function drawCoin(x, y, tick, ph) {
  const f = COINF[Math.floor(tick * 0.2 + ph * 3) % 16 & 15];
  ctx.drawImage(f.c, x - 14, y - 14, 28, 28);
  const tw = (tick + ph * 37) % 90;
  if (tw < 14) { const s = Math.sin(tw / 14 * Math.PI) * 5; ctx.save(); ctx.translate(x + 5, y - 6); starPath(ctx, 0, 0, s, s * 0.22, 4); fs(ctx, '#fff'); ctx.restore(); }
}

/* gold "?" block (coins) and cream star block (power-ups), with moving light */
function drawPrize(S, power, x, y, tick, c) {
  if (power) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.28 + 0.2 * Math.sin(tick * 0.09 + c);
    const gl = ctx.createRadialGradient(x + T / 2, y + T / 2, 6, x + T / 2, y + T / 2, 34); gl.addColorStop(0, '#fff3a6'); gl.addColorStop(1, 'rgba(255,243,166,0)');
    circ(ctx, x + T / 2, y + T / 2, 34); fs(ctx, gl); ctx.restore();
  }
  ctx.drawImage((power ? S.power : S.prize).c, x, y, T, T);
  const t = (tick * 1.1 + c * 23) % 170;
  if (t < 46) {
    ctx.save(); rrect(ctx, x + 1.5, y + 1.5, T - 3, T - 3, 4); ctx.clip(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#fff';
    const sx = x - 14 + t * 1.3; poly(ctx, [[sx, y + T], [sx + 7, y + T], [sx + 19, y], [sx + 12, y]]); ctx.fill(); ctx.restore();
  }
}

/* ---------- power-up icons: original designs, 30x30, origin at the centre ---------- */
const ICON = {
  shield(g) {
    g.beginPath(); g.moveTo(0, -12); g.quadraticCurveTo(7, -9, 11, -9); g.quadraticCurveTo(11, 6, 0, 13); g.quadraticCurveTo(-11, 6, -11, -9); g.quadraticCurveTo(-7, -9, 0, -12); g.closePath();
    fs(g, vgrad(g, -12, 13, ['#1db583', C.green]), C.ink, 1.8);
    g.beginPath(); g.moveTo(0, -8.5); g.quadraticCurveTo(5, -6.5, 8, -6.2); g.quadraticCurveTo(8, 4, 0, 9.2); g.quadraticCurveTo(-8, 4, -8, -6.2); g.quadraticCurveTo(-5, -6.5, 0, -8.5); g.closePath(); fs(g, null, C.brgold, 1.6);
    poly(g, [[-5, -1], [0, 3.5], [5, -1], [5, 2], [0, 6.5], [-5, 2]]); fs(g, C.cream);
  },
  stampede(g) { // a gold flame: charge through everything
    g.beginPath(); g.moveTo(0, -13); g.bezierCurveTo(9, -6, 12, 0, 9, 7); g.bezierCurveTo(7, 12, -7, 12, -9, 7); g.bezierCurveTo(-12, 1, -5, -2, -6, -8); g.bezierCurveTo(-2, -6, -1, -9, 0, -13); g.closePath();
    fs(g, vgrad(g, -13, 12, ['#ffe36a', '#ff9d1c', '#f0541a']), C.ink, 1.8);
    g.beginPath(); g.moveTo(0, -4); g.bezierCurveTo(5, 0, 6, 4, 4, 7.5); g.bezierCurveTo(2, 10, -3, 10, -4.5, 7); g.bezierCurveTo(-6, 3, -1, 1, 0, -4); g.closePath(); fs(g, '#fff6c4');
  },
  football(g) {
    g.save(); g.rotate(-0.5);
    g.beginPath(); g.moveTo(-13, 0); g.quadraticCurveTo(0, -11.5, 13, 0); g.quadraticCurveTo(0, 11.5, -13, 0); g.closePath(); fs(g, vgrad(g, -8, 8, ['#b86a36', '#7c3f1c']), C.ink, 1.8);
    g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-5, -0.5); g.lineTo(5, -0.5); for (let i = -4; i <= 4; i += 2.6) { g.moveTo(i, -2.6); g.lineTo(i, 1.6); } g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-9.2, -3.1); g.quadraticCurveTo(-8.2, 0, -9.2, 3.1); g.moveTo(9.2, -3.1); g.quadraticCurveTo(8.2, 0, 9.2, 3.1); g.stroke();
    g.restore();
  },
  hooves(g) { // winged sneaker: double jump
    g.beginPath(); g.moveTo(-11, -9); g.quadraticCurveTo(-2, -15, 2, -4); g.lineTo(-3, -2); g.quadraticCurveTo(-6, -7, -9, -5); g.lineTo(-5, -1); g.lineTo(-12, -3); g.closePath(); fs(g, '#fffdf2', C.ink, 1.5);
    g.beginPath(); g.moveTo(-7, -2); g.lineTo(-1, -3); g.quadraticCurveTo(3, 2, 10, 3); g.quadraticCurveTo(13, 4, 12.5, 8); g.lineTo(-8, 8); g.closePath(); fs(g, vgrad(g, -3, 8, ['#22b384', C.green]), C.ink, 1.7);
    rrect(g, -9, 7, 22, 4, 2); fs(g, '#fffdf2', C.ink, 1.4);
    g.strokeStyle = C.brgold; g.lineWidth = 1.8; g.beginPath(); g.moveTo(0, 0); g.lineTo(3, 5.5); g.moveTo(3.5, 1.5); g.lineTo(6, 5.5); g.stroke();
  },
  magnet(g) {
    g.save(); g.rotate(0.6);
    g.beginPath(); g.arc(0, 0, 10, Math.PI, 0); g.lineTo(10, 9); g.lineTo(4.5, 9); g.lineTo(4.5, 0); g.arc(0, 0, 4.5, 0, Math.PI, true); g.lineTo(-4.5, 9); g.lineTo(-10, 9); g.closePath();
    fs(g, vgrad(g, -10, 9, ['#ff6b5e', '#c9262c']), C.ink, 1.8);
    g.fillStyle = '#eef2f5'; g.fillRect(-10, 4.5, 5.5, 4.5); g.fillRect(4.5, 4.5, 5.5, 4.5);
    g.strokeStyle = C.ink; g.lineWidth = 1.5; g.strokeRect(-10, 4.5, 5.5, 4.5); g.strokeRect(4.5, 4.5, 5.5, 4.5);
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, 7.6, Math.PI * 1.15, Math.PI * 1.6); g.stroke();
    g.restore();
  },
  heart(g) {
    g.beginPath(); g.moveTo(0, 11); g.bezierCurveTo(-16, 0, -11, -13, 0, -5.5); g.bezierCurveTo(11, -13, 16, 0, 0, 11); g.closePath();
    fs(g, vgrad(g, -10, 11, ['#2bc892', C.green]), C.ink, 1.8);
    ell(g, -5, -4.5, 3.2, 2, -0.6); fs(g, 'rgba(255,255,255,.75)');
    g.font = '900 9px "Arial Black", sans-serif'; g.textAlign = 'center'; g.fillStyle = C.cream; g.fillText('+1', 0.5, 5.2);
  }
};
const ICONS = {};
Object.keys(ICON).forEach(k => { const S = mk(32, 32, 3); S.g.translate(16, 16); ICON[k](S.g); ICONS[k] = S; });
function drawIcon(kind, x, y, s) { const S = ICONS[kind]; if (S) ctx.drawImage(S.c, x - 16 * (s || 1), y - 16 * (s || 1), 32 * (s || 1), 32 * (s || 1)); }

/* a power-up floating in the world: glow ring, bob, sparkle */
function drawItem(it, tick) {
  const x = it.x + it.w / 2, y = it.y + it.h / 2 + (it.rise > 0 ? 0 : Math.sin(tick * 0.09 + it.x) * 2.5);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const gl = ctx.createRadialGradient(x, y, 4, x, y, 30); gl.addColorStop(0, 'rgba(255,240,170,.6)'); gl.addColorStop(1, 'rgba(255,240,170,0)'); circ(ctx, x, y, 30); fs(ctx, gl); ctx.restore();
  circ(ctx, x, y, 17); fs(ctx, 'rgba(255,255,255,.22)', 'rgba(255,255,255,.8)', 1.5);
  drawIcon(it.kind, x, y, 1);
  for (let i = 0; i < 3; i++) { const a = tick * 0.05 + i * 2.1, s = 2 + Math.sin(tick * 0.2 + i) * 1.2; ctx.save(); ctx.translate(x + Math.cos(a) * 21, y + Math.sin(a) * 21); starPath(ctx, 0, 0, s, s * 0.25, 4); fs(ctx, '#fffbe0'); ctx.restore(); }
}

function drawMover(m) {
  ell(ctx, m.x + m.w / 2, m.y + 21, m.w * 0.42, 4); fs(ctx, 'rgba(0,0,0,.18)');
  rrect(ctx, m.x, m.y, m.w, 14, 6); fs(ctx, vgrad(ctx, m.y, m.y + 14, ['#fbe9a3', '#d3a93a', '#96701c']), C.ink, 1.6);
  rrect(ctx, m.x + 4, m.y + 2.5, m.w - 8, 5, 2.5); fs(ctx, vgrad(ctx, m.y + 2, m.y + 8, ['#1fa878', C.green]));
  ctx.fillStyle = C.gold; for (let i = 12; i < m.w - 12; i += 12) poly(ctx, [[m.x + i, m.y + 3.2], [m.x + i + 3, m.y + 5], [m.x + i, m.y + 6.8]]), ctx.fill();
  [m.x + 9, m.x + m.w - 9].forEach(px => { poly(ctx, [[px - 5, m.y + 14], [px + 5, m.y + 14], [px + 2.5, m.y + 20], [px - 2.5, m.y + 20]]); fs(ctx, '#6f7c88', C.ink, 1.3); });
}

function drawCheckpoint(c, tick) {
  const x = c.x + 8, base = GROUND * T, top = base - 92;
  rrect(ctx, x - 7, base - 6, 14, 6, 2); fs(ctx, '#7a858f', C.ink, 1.4);
  rrect(ctx, x - 2, top, 4, 88, 2); fs(ctx, vgrad(ctx, top, base, ['#f4f6f8', '#aab4bd']), C.ink, 1.3);
  circ(ctx, x, top - 2, 4); fs(ctx, c.on ? C.brgold : '#cfd6dc', C.ink, 1.3);
  const w = 40, h = 26, k = c.on ? 1 : 0.35; ctx.beginPath(); ctx.moveTo(x + 2, top + 4);
  for (let i = 1; i <= 8; i++) ctx.lineTo(x + 2 + w * i / 8, top + 4 + h / 2 * (i / 8) + Math.sin(tick * 0.14 - i * 0.7) * 2.2 * k * (i / 8));
  for (let i = 8; i >= 0; i--) ctx.lineTo(x + 2 + w * i / 8 * 0.999, top + 4 + h - h / 2 * (i / 8) + Math.sin(tick * 0.14 - i * 0.7) * 2.2 * k * (i / 8));
  ctx.closePath(); fs(ctx, c.on ? vgrad(ctx, top, top + h + 6, ['#19a274', C.green]) : '#aab1b7', C.ink, 1.5);
  if (c.on) { starPath(ctx, x + 13, top + 4 + h / 2, 5.5, 2.4); fs(ctx, C.brgold); }
}
