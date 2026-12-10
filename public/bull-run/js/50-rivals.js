"use strict";
/* Rivals: original cartoon critters in the colours of conference opponents. Each is drawn from its feet, facing right. */
const FOES = {
  tiger:  { w: 30, h: 26, speed: 1.1, kind: 'walk', name: 'Tigers' },
  owl:    { w: 30, h: 24, kind: 'fly', name: 'Owls', pal: ['#9d2235', '#6f1424', '#ffffff'] },
  owl2:   { w: 30, h: 24, kind: 'fly', name: 'Owls', pal: ['#0b4a9e', '#083672', '#d81f2a'] },
  owl3:   { w: 30, h: 24, kind: 'fly', name: 'Owls', pal: ['#1b2f66', '#101d42', '#b9c0c9'] },
  pirate: { w: 28, h: 30, speed: 1.0, kind: 'hop', name: 'Pirates' },
  wave:   { w: 34, h: 24, speed: 1.5, kind: 'walk', surge: true, name: 'Green Wave' },
  runner: { w: 26, h: 28, speed: 2.7, kind: 'walk', name: 'Roadrunners' },
  knight: { w: 28, h: 32, speed: 0.9, kind: 'walk', hp: 2, name: 'Black Knights' },
  goat:   { w: 32, h: 28, speed: 0.8, kind: 'charge', name: 'Goats' },
  cane:   { w: 30, h: 40, speed: 1.3, kind: 'walk', spiky: true, name: 'Golden Hurricane' },
  husky:   { w: 30, h: 26, speed: 1.3, kind: 'walk', name: 'Huskies' },
  bulldog: { w: 30, h: 24, speed: 1.0, kind: 'walk', hp: 2, name: 'Dukes' },
  bronco:  { w: 34, h: 32, speed: 0.9, kind: 'charge', name: 'Broncos' },
  cardinal:{ w: 30, h: 24, kind: 'fly', name: 'Cardinals' },
  eagle:   { w: 30, h: 24, kind: 'fly', name: 'Mean Green' },
  dragon:  { w: 30, h: 26, kind: 'fly', name: 'Blazers' },
  rattler: { w: 30, h: 24, speed: 0.7, kind: 'walk', spiky: true, name: 'Rattlers' },
  miner:   { w: 28, h: 30, speed: 1.0, kind: 'hop', name: '49ers' },
  fish:    { w: 30, h: 24, kind: 'fly', name: 'Snapper fish' },
  bat:     { w: 30, h: 22, kind: 'fly', name: 'Cave bats' },
  chomper: { w: 40, h: 56, kind: 'pop', spiky: true, name: 'Chompers' }
};
function angryEye(x, y, r, slant) { // white eye, dark pupil, heavy brow
  ell(ctx, x, y, r, r * 1.1); fs(ctx, '#fff', C.ink, 1.2);
  circ(ctx, x + r * 0.3, y + r * 0.15, r * 0.48); fs(ctx, '#1b120c');
  ctx.strokeStyle = C.ink; ctx.lineWidth = 1.9; ctx.beginPath(); ctx.moveTo(x - r * 1.2, y - r * (1.25 + slant)); ctx.lineTo(x + r * 1.25, y - r * (1.25 - slant)); ctx.stroke();
}
function feet(s, col, spread) { [[-spread, s], [spread, -s]].forEach(f => { ell(ctx, f[0] + f[1] * 3, -2.2 - Math.max(0, f[1]) * 2, 5, 3); fs(ctx, col, C.ink, 1.3); }); }

const RIVAL = {
  tiger(e, tick) { // an orange striped tiger in a blue and grey scarf
    const a = tick * 0.22 + e.ph, s = Math.sin(a), or = '#f28a1e', orD = '#d2660f', blk = '#231a16', blue = '#1553b6', grey = '#aab4c2';
    ctx.beginPath(); ctx.moveTo(-12, -13); ctx.quadraticCurveTo(-22, -12, -19, -25 + s * 2); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.stroke(); ctx.strokeStyle = or; ctx.lineWidth = 3.4; ctx.stroke();
    ctx.strokeStyle = blk; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(-19.9, -17.5 + s); ctx.lineTo(-20.2, -19.5 + s); ctx.moveTo(-19.3, -23 + s * 2); ctx.lineTo(-19, -25 + s * 2); ctx.stroke();
    [[-10, a], [-5, a + Math.PI], [3, a + Math.PI * 0.5], [8, a + Math.PI * 1.5]].forEach(l => { const sw = Math.sin(l[1]) * 2.6; ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(l[0], -9); ctx.lineTo(l[0] + sw, -2); ctx.stroke(); ctx.strokeStyle = orD; ctx.lineWidth = 3.4; ctx.stroke(); rrect(ctx, l[0] + sw - 2.8, -3.2, 6, 3.2, 1.4); fs(ctx, '#fff', C.ink, 1); });
    rrect(ctx, -15, -20, 24, 13, 6.5); fs(ctx, vgrad(ctx, -20, -7, ['#ffa43a', or]), C.ink, 1.6);
    rrect(ctx, -11, -10.5, 16, 3, 1.5); fs(ctx, '#fff4dc');
    ctx.fillStyle = blk; [-11, -6.5, -2].forEach(x => { poly(ctx, [[x - 1.6, -20], [x + 1.6, -20], [x + 0.4, -13.5]]); ctx.fill(); });
    [[2, -27.5], [12.5, -27.5]].forEach(q => { circ(ctx, q[0], q[1], 3.6); fs(ctx, or, C.ink, 1.4); circ(ctx, q[0], q[1] + 0.4, 1.7); fs(ctx, '#f6b7a8'); });
    circ(ctx, 7.5, -19, 9.3); fs(ctx, vgrad(ctx, -28, -10, ['#ffa43a', or]), C.ink, 1.6);
    ctx.fillStyle = blk; [[5.5, -28.2, 6.3, -24], [9.5, -28.2, 8.7, -24]].forEach(q => { poly(ctx, [[q[0] - 1, q[1]], [q[0] + 1, q[1]], [q[2], q[3]]]); ctx.fill(); });
    poly(ctx, [[-1.6, -20.5], [1.8, -19.5], [-1.4, -18]]); ctx.fill(); poly(ctx, [[16.6, -20.5], [13.4, -19.5], [16.4, -18]]); ctx.fill();
    ell(ctx, 9.5, -14.5, 6.2, 4.3); fs(ctx, '#fff4dc', C.ink, 1.2);
    poly(ctx, [[8, -16.8], [11.6, -16.8], [9.8, -14.6]]); fs(ctx, '#e8798a', C.ink, 0.8);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(9.8, -14.6); ctx.lineTo(9.8, -13); ctx.moveTo(5.5, -14.5); ctx.lineTo(0, -15.5); ctx.moveTo(5.5, -13.3); ctx.lineTo(0.5, -12.4); ctx.moveTo(13.8, -14.5); ctx.lineTo(19, -15.5); ctx.moveTo(13.8, -13.3); ctx.lineTo(18.5, -12.4); ctx.stroke();
    poly(ctx, [[7, -12.4], [8.6, -12.4], [7.8, -10]]); fs(ctx, '#fff', C.ink, 0.7); poly(ctx, [[11, -12.4], [12.6, -12.4], [11.8, -10]]); fs(ctx, '#fff', C.ink, 0.7);
    angryEye(4.4, -20.4, 2.5, 0.4); angryEye(11.2, -20.4, 2.5, -0.4);
    rrect(ctx, -2.5, -11.5, 7, 4, 1.5); fs(ctx, blue, C.ink, 1.2); ctx.fillStyle = grey; ctx.fillRect(0, -11.2, 1.6, 3.4);
    poly(ctx, [[-1, -8], [2.5, -8], [1.5, -2.5 + s], [-2, -3 + s]]); fs(ctx, blue, C.ink, 1.2); ctx.fillStyle = grey; ctx.fillRect(-1.2, -5.5 + s * 0.6, 3.2, 1.3);
  },
  owl(e, tick, pal) {
    const fl = Math.sin(tick * 0.35 + e.ph), y0 = -12;
    [-1, 1].forEach(sd => { ctx.save(); ctx.translate(sd * 9, y0 - 2); ctx.rotate(sd * (0.25 + fl * 0.75)); ell(ctx, sd * 9, 0, 11, 5.5); fs(ctx, pal[1], C.ink, 1.5); ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(sd * 3, 1.5); ctx.lineTo(sd * 16, 1.5); ctx.stroke(); ctx.restore(); });
    [-7, 7].forEach(x => { poly(ctx, [[x - 4, y0 - 8], [x + (x < 0 ? -3 : 3), y0 - 16], [x + 4, y0 - 8]]); fs(ctx, pal[0], C.ink, 1.4); });
    ell(ctx, 0, y0, 12.5, 12); fs(ctx, vgrad(ctx, y0 - 12, y0 + 12, [pal[0], pal[1]]), C.ink, 1.6);
    ell(ctx, 0, y0 + 5, 7.5, 6); fs(ctx, pal[2]);
    ctx.strokeStyle = pal[0]; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = -1; i <= 1; i++) { ctx.moveTo(i * 4 - 1.6, y0 + 6); ctx.lineTo(i * 4, y0 + 8); ctx.lineTo(i * 4 + 1.6, y0 + 6); } ctx.stroke();
    [-5, 5].forEach(x => { circ(ctx, x, y0 - 3, 5.2); fs(ctx, '#ffe066', C.ink, 1.3); circ(ctx, x + 0.9, y0 - 2.6, 2.3); fs(ctx, '#1b120c'); circ(ctx, x + 1.6, y0 - 3.5, 0.8); fs(ctx, '#fff'); });
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-10.5, y0 - 9); ctx.lineTo(-1.5, y0 - 6); ctx.moveTo(10.5, y0 - 9); ctx.lineTo(1.5, y0 - 6); ctx.stroke();
    poly(ctx, [[-2.2, y0 - 0.5], [2.2, y0 - 0.5], [0, y0 + 3.6]]); fs(ctx, '#f39c1f', C.ink, 1.1);
    [-4, 4].forEach(x => { ctx.strokeStyle = '#f39c1f'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x - 1.5, y0 + 12.5); ctx.lineTo(x - 1.5, y0 + 15); ctx.moveTo(x + 1.5, y0 + 12.5); ctx.lineTo(x + 1.5, y0 + 15); ctx.stroke(); });
  },
  pirate(e, tick) {
    const s = e.grounded ? Math.sin(tick * 0.2 + e.ph) : 0, purple = '#5b2a8c', gold = '#f7c52c', skin = '#e9b98c', sq = e.grounded ? 0 : -0.06;
    ctx.scale(1 - sq, 1 + sq);
    feet(s, '#2a1c14', 6);
    // cutlass
    ctx.save(); ctx.translate(13, -12); ctx.rotate(-0.5 + s * 0.15);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(5, -10, 1, -17); ctx.quadraticCurveTo(0, -9, -2.5, -1); ctx.closePath(); fs(ctx, '#e3e9ee', C.ink, 1.2);
    rrect(ctx, -4, -1.5, 7, 3, 1.2); fs(ctx, gold, C.ink, 1); ctx.restore();
    // striped shirt and head
    rrect(ctx, -11, -15, 22, 13, 5); fs(ctx, '#fff', C.ink, 1.5);
    ctx.save(); rrect(ctx, -11, -15, 22, 13, 5); ctx.clip(); ctx.fillStyle = purple; for (let y = -14; y < -2; y += 5) ctx.fillRect(-12, y, 24, 2.4); ctx.restore();
    rrect(ctx, -11, -15, 22, 13, 5); fs(ctx, null, C.ink, 1.5);
    circ(ctx, 0, -20, 10.5); fs(ctx, skin, C.ink, 1.6);
    ctx.fillStyle = 'rgba(60,40,30,.28)'; ctx.beginPath(); ctx.arc(0, -20, 9.6, 0.15, Math.PI - 0.15); ctx.fill();
    // bandana with knot
    ctx.beginPath(); ctx.arc(0, -20, 10.5, Math.PI * 1.02, Math.PI * 1.98); ctx.quadraticCurveTo(0, -24.5, -10.4, -20.8); ctx.closePath(); fs(ctx, purple, C.ink, 1.5);
    [[-5, -26.5], [0, -28], [5, -26.5]].forEach(d => { circ(ctx, d[0], d[1], 1.1); fs(ctx, gold); });
    poly(ctx, [[-10, -22], [-17, -25 + s], [-15, -19 + s]]); fs(ctx, purple, C.ink, 1.3);
    // patch, eye, scowl, earring
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-9.5, -23); ctx.lineTo(9, -18); ctx.stroke();
    ell(ctx, -2.5, -19.5, 3.2, 3); fs(ctx, '#1b120c');
    angryEye(5, -19.5, 2.7, -0.35);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-2, -13.5); ctx.quadraticCurveTo(2.5, -16, 7, -13.5); ctx.stroke();
    circ(ctx, -10, -16.5, 1.9); fs(ctx, null, gold, 1.5);
  },
  wave(e, tick) {
    const k = Math.sin(tick * 0.12 + e.ph), top = -24 - k * 1.5, sea = '#1e8a6a', deep = '#0f5a48', sky = '#6fb8f0';
    ctx.beginPath(); ctx.moveTo(-17, 0); ctx.quadraticCurveTo(-13, -8, -6, top + 6); ctx.quadraticCurveTo(2, top - 4, 13, top + 3);
    ctx.quadraticCurveTo(19, top + 9, 12, top + 15); ctx.quadraticCurveTo(8, top + 9, 3, top + 13); ctx.quadraticCurveTo(-1, -5, 9, -3); ctx.quadraticCurveTo(15, -2, 17, 0); ctx.closePath();
    fs(ctx, vgrad(ctx, top, 0, [sea, deep]), C.ink, 1.6);
    ctx.beginPath(); ctx.moveTo(4, top + 13); ctx.quadraticCurveTo(0, -5, 9, -3); ctx.quadraticCurveTo(4, -8, 8.5, top + 10); ctx.closePath(); fs(ctx, sky);
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(-12, -4); ctx.quadraticCurveTo(-8, -12, -3, top + 9); ctx.stroke();
    [[-6, top + 5.5, 3], [-1, top + 1.5, 3.6], [5, top + 0.5, 3.8], [10.5, top + 2.5, 3.4], [15, top + 7, 2.8], [12.5, top + 13, 2.4]].forEach(f => { circ(ctx, f[0], f[1], f[2]); fs(ctx, '#fff', C.ink, 1.1); });
    [[16, top - 3 - k * 2, 1.4], [20, top + 3 + k * 2, 1.1], [9, top - 5 + k, 1.2]].forEach(d => { circ(ctx, d[0], d[1], d[2]); fs(ctx, '#fff'); });
    angryEye(-6.5, -11, 2.6, 0.4); angryEye(-0.5, -11, 2.6, -0.1);
  }
};
