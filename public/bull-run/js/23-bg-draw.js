"use strict";
/* Sky, clouds, sun or moon, the parallax layers and the weather drawn on top. */
function cloudSprite(th, seed, w) {
  const h = w * 0.5, S = mk(w, h, 1.5), g = S.g, n = 6 + Math.floor(rnd(seed) * 3);
  g.fillStyle = '#fff';
  for (let i = 0; i < n; i++) {
    const r = w * (0.085 + 0.095 * Math.sin(Math.PI * (i + 0.5) / n) + 0.035 * rnd(seed + i));
    circ(g, w * (0.16 + 0.68 * i / (n - 1)), h * 0.66 - r * 0.62, r); g.fill();
  }
  rrect(g, w * 0.06, h * 0.52, w * 0.88, h * 0.3, h * 0.15); g.fill();
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = vgrad(g, h * 0.1, h * 0.86, [th.cloud[0], th.cloud[0], th.cloud[1]]); g.fillRect(0, 0, w, h);
  g.globalAlpha = 0.35; g.fillStyle = th.cloud[1];
  for (let i = 0; i < n; i++) { circ(g, w * (0.2 + 0.68 * i / (n - 1)), h * 0.78, w * 0.08); g.fill(); }
  g.globalAlpha = 0.5; g.fillStyle = th.cloud[0];
  for (let i = 0; i < 3; i++) { ell(g, w * (0.3 + i * 0.2), h * (0.3 + rnd(seed + i + 20) * 0.1), w * 0.09, h * 0.07); g.fill(); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  return S;
}

function sunSprite(th) {
  const s = th.sun, R = s.r * 4.2, S = mk(R * 2, R * 2, 1.5), g = S.g;
  const gl = g.createRadialGradient(R, R, s.r * 0.6, R, R, R);
  gl.addColorStop(0, 'rgba(' + s.glow + ',.75)'); gl.addColorStop(0.35, 'rgba(' + s.glow + ',.22)'); gl.addColorStop(1, 'rgba(' + s.glow + ',0)');
  circ(g, R, R, R); fs(g, gl);
  circ(g, R, R, s.r); fs(g, s.core);
  if (s.moon) {
    g.fillStyle = 'rgba(150,160,200,.35)';
    [[-0.3, -0.2, 0.22], [0.25, 0.3, 0.16], [0.3, -0.35, 0.1], [-0.2, 0.4, 0.09]].forEach(c => { circ(g, R + c[0] * s.r, R + c[1] * s.r, c[2] * s.r); g.fill(); });
    g.globalCompositeOperation = 'source-atop'; const sh = g.createRadialGradient(R - s.r * 0.4, R - s.r * 0.4, s.r * 0.3, R, R, s.r * 1.2);
    sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(60,70,130,.55)'); circ(g, R, R, s.r + 1); fs(g, sh); g.globalCompositeOperation = 'source-over';
  }
  return S;
}

const BGCACHE = {};
function buildBackground(name) {
  if (BGCACHE[name]) return BGCACHE[name];
  const th = THEMES[name], X = th.bg ? BGX[th.bg] : null, B = { th, name, far: X ? X.far(th) : paintFar(th), mid: X ? X.mid(th) : paintMid(th), near: X ? X.near(th) : paintNear(th), clouds: [], sun: th.sun ? sunSprite(th) : null };
  for (let i = 0; i < 5; i++) B.clouds.push(cloudSprite(th, i * 17 + 3, 190 + i * 38));
  B.skyGrad = vgrad(ctx, 0, 430, th.sky);
  return (BGCACHE[name] = B);
}

function drawLayer(L, cam, par) {
  const off = -(((cam * par) % BGW) + BGW) % BGW;
  ctx.drawImage(L.c, off, 0, BGW, VH);
  if (off + BGW < VW) ctx.drawImage(L.c, off + BGW, 0, BGW, VH);
}

function drawBackground(B, cam, tick) {
  const th = B.th;
  ctx.fillStyle = B.skyGrad; ctx.fillRect(0, 0, VW, VH);
  if (th.stars) {
    for (let i = 0; i < 110; i++) {
      const tw = 0.45 + 0.55 * Math.sin(tick * 0.03 + i * 1.7), s = rnd(i + 5) > 0.85 ? 2.4 : 1.4;
      ctx.globalAlpha = tw * (0.5 + rnd(i) * 0.5); ctx.fillStyle = i % 9 === 0 ? '#ffe9b0' : '#e8eeff';
      ctx.fillRect(((rnd(i) * 1300 - cam * 0.02) % 1300 + 1300) % 1300 - 100, rnd(i + 50) * 330, s, s);
    }
    ctx.globalAlpha = 1;
  }
  if (B.sun) { const s = th.sun, R = B.sun.w / 2; ctx.drawImage(B.sun.c, s.x - R - cam * 0.01, s.y - R, B.sun.w, B.sun.h); }
  const n = th.cloudCount || 9, span = 2300;
  ctx.globalAlpha = th.cloudAlpha;
  for (let i = 0; i < n; i++) {
    const S = B.clouds[i % B.clouds.length], k = 0.55 + rnd(i + 70) * 0.75, w = S.w * k, h = S.h * k;
    const x = ((i * span / n + rnd(i + 80) * 160 - cam * (0.06 + rnd(i + 90) * 0.06) - tick * (0.05 + rnd(i + 95) * 0.06)) % span + span) % span - 320;
    ctx.drawImage(S.c, x, (th.rain ? 4 : 22) + rnd(i + 60) * (th.rain ? 120 : 170), w, h);
  }
  ctx.globalAlpha = 1;
  drawLayer(B.far, cam, 0.12); drawLayer(B.mid, cam, 0.3); drawLayer(B.near, cam, 0.55);
  // the ground falls away into shadow where there is a pit
  const pg = ctx.createLinearGradient(0, GROUND * T - 6, 0, VH); pg.addColorStop(0, 'rgba(' + th.pit + ',0)'); pg.addColorStop(1, 'rgba(' + th.pit + ',.85)');
  ctx.fillStyle = pg; ctx.fillRect(0, GROUND * T - 6, VW, VH);
}

function drawWeather(B, cam, tick) {
  const th = B.th;
  if (th.rain) {
    ctx.strokeStyle = 'rgba(215,230,245,.42)'; ctx.lineWidth = 1.4; ctx.beginPath();
    for (let i = 0; i < 110; i++) {
      const sp = 13 + rnd(i + 7) * 7, x = ((rnd(i) * 1200 - tick * 3.2 - cam * 0.4) % 1200 + 1200) % 1200 - 100, y = (rnd(i + 40) * VH + tick * sp) % (VH + 40) - 20;
      ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 17);
    }
    ctx.stroke();
    const f = tick % 520;
    if (f < 5 || (f > 9 && f < 13)) { ctx.fillStyle = 'rgba(235,242,255,.32)'; ctx.fillRect(0, 0, VW, VH); }
  }
  if (th.stars) for (let i = 0; i < 14; i++) { // fireflies
    const x = ((rnd(i + 400) * 1100 + Math.sin(tick * 0.011 + i) * 50 - cam * 0.7) % 1100 + 1100) % 1100 - 60, y = 300 + rnd(i + 410) * 150 + Math.sin(tick * 0.02 + i * 2) * 14;
    const a = 0.35 + 0.65 * Math.max(0, Math.sin(tick * 0.05 + i * 1.3));
    ctx.globalAlpha = a * 0.35; circ(ctx, x, y, 6); fs(ctx, '#e9ff9a'); ctx.globalAlpha = a; circ(ctx, x, y, 1.7); fs(ctx, '#f6ffc9');
  }
  if (th.confetti) for (let i = 0; i < 46; i++) {
    const x = ((rnd(i + 500) * 1060 + Math.sin(tick * 0.03 + i) * 26 - cam * 0.25) % 1060 + 1060) % 1060 - 50, y = (rnd(i + 560) * VH + tick * (0.8 + rnd(i + 505) * 1.1)) % (VH + 20) - 10;
    ctx.save(); ctx.translate(x, y); ctx.rotate(tick * 0.05 * (i % 2 ? 1 : -1) + i); ctx.globalAlpha = 0.9;
    ctx.fillStyle = [C.green, C.brgold, '#ffffff', C.gold][i % 4]; ctx.fillRect(-3, -1.5, 6, 3 + (i % 3)); ctx.restore();
  }
  ctx.globalAlpha = 1;
}
