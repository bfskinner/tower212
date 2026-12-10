"use strict";
/* Title screen, overlay panels and the main loop. */
function logo(s, x, y, size) {
  ctx.font = '900 ' + size + 'px "Arial Black", Impact, "Trebuchet MS", sans-serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(0,30,20,.55)'; ctx.lineWidth = size * 0.2; ctx.strokeText(s, x + 4, y + 7);
  ctx.strokeStyle = C.dkgreen; ctx.lineWidth = size * 0.2; ctx.strokeText(s, x, y);
  ctx.strokeStyle = '#fffdf2'; ctx.lineWidth = size * 0.07; ctx.strokeText(s, x, y);
  ctx.fillStyle = vgrad(ctx, y - size * 0.8, y, ['#fff3a6', C.brgold, '#d98a1a']); ctx.fillText(s, x, y);
}
function groundStrip(S, cam, y) {
  const L = { W: 9999, g: [] }; for (let r = 0; r < ROWS; r++) L.g.push([]);
  const fake = { W: 9999, g: { length: ROWS } };
  for (let c = Math.floor(cam / T) - 1; c < Math.floor(cam / T) + 29; c++) for (let r = 0; r < 2; r++) {
    const v = ((c * 7 + r * 3) % 3 + 3) % 3, sp = r === 0 ? S.top[v] : S.inner[v]; ctx.drawImage(sp.c, c * T - cam, y + r * T - 10, T, T + 10);
  }
}

function panel(title, lines, sub) {
  ctx.fillStyle = 'rgba(0,30,21,.66)'; ctx.fillRect(0, 0, VW, VH);
  rrect(ctx, VW / 2 - 320, 110, 640, 310, 22); fs(ctx, 'rgba(0,64,44,.9)', C.gold, 3);
  rrect(ctx, VW / 2 - 310, 120, 620, 290, 16); fs(ctx, null, 'rgba(207,196,147,.35)', 1.5);
  logo(title, VW / 2, 200, 54);
  lines.forEach((s, i) => label(s, VW / 2, 252 + i * (lines.length > 3 ? 29 : 34), lines.length > 3 ? 19 : 22, i === 0 ? '#fff' : C.gold));
  if (sub && G.tick % 64 < 44) label(sub, VW / 2, 392, 20, '#ffe36a');
}

/* fixed 60 updates per second, however fast the screen refreshes */
let last = performance.now(), acc = 0;
function frame(now) {
  acc += Math.min(100, now - last); last = now;
  while (acc >= 1000 / 60) { update(); acc -= 1000 / 60; }
  draw();
  requestAnimationFrame(frame);
}
buildBackground('day'); buildTiles('day');
requestAnimationFrame(frame);
