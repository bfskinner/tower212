"use strict";
/* Three pre-painted parallax layers per theme. Each is BGW wide and tiles seamlessly. */
const BGW = 1920, BGS = 1.5;
const wave = (x, k, ph) => Math.sin(TAU * x / BGW * k + ph);
function ridge(g, fn, bottom) { g.beginPath(); g.moveTo(0, bottom); for (let x = 0; x <= BGW; x += 8) g.lineTo(x, fn(x)); g.lineTo(BGW, bottom); g.closePath(); }
function wrapDraw(x, halfW, fn) { fn(x); if (x - halfW < 0) fn(x + BGW); if (x + halfW > BGW) fn(x - BGW); }

function paintFar(th) {
  const L = mk(BGW, VH, BGS), g = L.g, base = 404;
  ridge(g, x => 372 - 16 * wave(x, 3, 1) - 9 * wave(x, 7, 0.4), VH); fs(g, th.farLine);
  paintLandmarks(g, th, base);
  if (th.stadium) wrapDraw(1000, 260, x => {
    g.fillStyle = th.far[2]; g.beginPath(); g.moveTo(x - 240, base + 20); g.lineTo(x - 215, base - 62); g.quadraticCurveTo(x, base - 96, x + 215, base - 62); g.lineTo(x + 240, base + 20); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 215, base - 62); g.quadraticCurveTo(x, base - 96, x + 215, base - 62); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2;
    for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(x - 218 - k * 5, base - 62 + k * 18); g.quadraticCurveTo(x, base - 96 + k * 18, x + 218 + k * 5, base - 62 + k * 18); g.stroke(); }
    [-190, -70, 70, 190].forEach(dx => {
      g.fillStyle = th.far[2]; g.fillRect(x + dx - 2, base - 150, 4, 90); g.fillRect(x + dx - 16, base - 160, 32, 12);
      g.fillStyle = '#fffbe0'; for (let q = 0; q < 4; q++) g.fillRect(x + dx - 14 + q * 8, base - 158, 5, 3), g.fillRect(x + dx - 14 + q * 8, base - 153, 5, 3);
    });
  });
  const hz = g.createLinearGradient(0, 250, 0, 430); hz.addColorStop(0, th.sky[2] + '00'); hz.addColorStop(1, th.sky[2] + '50');
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = hz; g.fillRect(0, 300, BGW, 240); g.globalCompositeOperation = 'source-over';
  return L;
}

function paintMid(th) {
  const L = mk(BGW, VH, BGS), g = L.g, fn = x => 404 - 30 * wave(x, 2, 0.6) - 13 * wave(x, 5, 2.1);
  for (let i = 0; i < 26; i++) {
    const x = i * 74 + rnd(i + 100) * 40, y = fn(x % BGW) + 6;
    if (rnd(i + 130) > 0.42) wrapDraw(x, 60, px => drawOak(g, px, y, 15 + rnd(i + 3) * 12, th, i));
    else wrapDraw(x, 60, px => drawPalm(g, px, y, 62 + rnd(i + 5) * 34, (rnd(i + 9) - 0.5) * 22, th, i * 7));
  }
  ridge(g, fn, VH); fs(g, vgrad(g, 360, 480, [th.mid[0], th.mid[1]]));
  g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 2.5; g.beginPath(); for (let x = 0; x <= BGW; x += 8) x ? g.lineTo(x, fn(x) + 1.5) : g.moveTo(x, fn(x) + 1.5); g.stroke();
  // soft darker bands suggest mown stripes on the hills
  g.globalAlpha = 0.07; g.fillStyle = '#000';
  for (let k = 0; k < 3; k++) { ridge(g, x => fn(x) + 22 + k * 22 + 5 * wave(x, 4, k), VH); g.fill(); }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = th.sky[2] + '40'; g.fillRect(0, 0, BGW, VH); g.globalCompositeOperation = 'source-over';
  return L;
}

function paintNear(th) {
  const L = mk(BGW, VH, BGS), g = L.g, fn = x => 456 - 9 * wave(x, 3, 4) - 5 * wave(x, 8, 1);
  for (let i = 0; i < 9; i++) {
    const x = 90 + i * 213 + rnd(i + 200) * 60, y = fn(x % BGW) + 8;
    wrapDraw(x, 120, px => drawPalm(g, px, y, 150 + rnd(i + 210) * 70, (rnd(i + 220) - 0.5) * 46, th, i * 13 + 5));
  }
  for (let i = 0; i < 4; i++) { const x = 250 + i * 480, y = fn(x) + 6; wrapDraw(x, 60, px => drawLamp(g, px, y, 104, th, !!th.lamp && (th.stars || th.rain || th === THEMES.sunset))); }
  ridge(g, fn, VH); fs(g, vgrad(g, 440, VH, [th.near[0], th.near[1]]));
  for (let i = 0; i < 30; i++) {
    const x = i * 64 + rnd(i + 300) * 40, r = 13 + rnd(i + 310) * 12;
    wrapDraw(x, 50, px => drawBush(g, px, fn(((px % BGW) + BGW) % BGW) + 9, r, th, i * 3, i % 3 === 0));
  }
  return L;
}
