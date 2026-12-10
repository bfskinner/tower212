"use strict";
/* Bull Run — core: constants, canvas, helpers, input, sound. */
const T = 36, ROWS = 15, VW = 960, VH = 540, GROUND = 13, TAU = Math.PI * 2;
const C = { green: '#006747', dkgreen: '#00402c', gold: '#cfc493', brgold: '#f4c542', ink: '#2a1c14', cream: '#f6ecd2' };
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/* crisp rendering at any window size */
let SCALE = 1;
function fit() {
  const r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
  SCALE = clamp((r.width || VW) * dpr / VW, 1, 2.5);
  cv.width = Math.round(VW * SCALE); cv.height = Math.round(VH * SCALE);
}
addEventListener('resize', fit); fit();

/* offscreen canvas drawn in logical units at a fixed 2x resolution */
function mk(w, h, s) {
  s = s || 2; const c = document.createElement('canvas');
  c.width = Math.ceil(w * s); c.height = Math.ceil(h * s);
  const g = c.getContext('2d'); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
  return { c, g, w, h };
}

/* tiny path helpers that work on any 2D context */
function fs(g, fill, stroke, lw) { if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 2; g.stroke(); } }
function rrect(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function ell(g, x, y, rx, ry, rot) { g.beginPath(); g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot || 0, 0, TAU); }
function circ(g, x, y, r) { g.beginPath(); g.arc(x, y, Math.max(0.01, r), 0, TAU); }
function poly(g, pts, open) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (!open) g.closePath(); }
function vgrad(g, y0, y1, stops) { const gr = g.createLinearGradient(0, y0, 0, y1); stops.forEach((s, i) => gr.addColorStop(stops.length === 1 ? 0 : i / (stops.length - 1), s)); return gr; }
function shade(hex, amt) { // lighten (amt > 0) or darken (amt < 0) a #rrggbb colour
  const n = parseInt(hex.slice(1), 16), f = amt < 0 ? 0 : 255, t = Math.abs(amt);
  const ch = s => Math.round(((n >> s) & 255) + (f - ((n >> s) & 255)) * t);
  return 'rgb(' + ch(16) + ',' + ch(8) + ',' + ch(0) + ')';
}

/* ---------- input ---------- */
const keys = {};
addEventListener('keydown', e => {
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
  if (e.code === 'Backspace' && typeof G !== 'undefined' && G.state === 'entry') e.preventDefault();
  if (typeof typed === 'function') typed(e.key);
  if (!keys[e.code] && typeof press === 'function') press(e.code);
  keys[e.code] = true;
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
document.querySelectorAll('.pad button').forEach(b => {
  const k = b.dataset.k;
  b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (!keys[k]) press(k); keys[k] = true; });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => b.addEventListener(ev, () => { keys[k] = false; }));
});
addEventListener('touchstart', () => document.body.classList.add('touch'), { once: true });
cv.addEventListener('pointerdown', e => { const r = cv.getBoundingClientRect(); if (!(typeof onTap === 'function' && onTap((e.clientX - r.left) / r.width * VW, (e.clientY - r.top) / r.height * VH))) press('Enter'); });
const inL = () => keys.ArrowLeft || keys.KeyA, inR = () => keys.ArrowRight || keys.KeyD;
const inJump = () => keys.Space || keys.ArrowUp || keys.KeyW || keys.KeyZ;
const inRun = () => keys.ShiftLeft || keys.ShiftRight || keys.KeyK;
const isJumpKey = c => ['Space', 'ArrowUp', 'KeyW', 'KeyZ'].includes(c);
const isThrowKey = c => ['KeyX', 'KeyF', 'KeyJ'].includes(c);

/* ---------- sound: short original synth effects ---------- */
let AC = null, muted = false;
function beep(f, d, type, vol, slide, delay) {
  if (muted) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + (delay || 0);
    o.type = type || 'square'; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.linearRampToValueAtTime(Math.max(30, f + slide), t + d);
    g.gain.setValueAtTime(vol || 0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + 0.02);
  } catch (err) { /* sound is optional */ }
}
const seq = (notes, step, d, type, vol) => notes.forEach((f, i) => f && beep(f, d, type, vol, 0, i * step));
const sfx = {
  jump: () => beep(300, 0.16, 'square', 0.035, 300),
  jump2: () => beep(480, 0.16, 'square', 0.035, 380),
  coin: () => seq([988, 1319], 0.06, 0.12, 'square', 0.04),
  stomp: () => beep(220, 0.12, 'triangle', 0.1, -140),
  clank: () => { beep(900, 0.05, 'square', 0.04); beep(300, 0.1, 'triangle', 0.08, -100, 0.03); },
  hurt: () => beep(180, 0.4, 'sawtooth', 0.06, -130),
  down: () => seq([523, 392, 262], 0.08, 0.12, 'square', 0.05),
  bump: () => beep(130, 0.07, 'triangle', 0.09),
  item: () => seq([392, 494, 587, 784], 0.05, 0.1, 'triangle', 0.07),
  power: () => seq([523, 659, 784, 1047, 1319], 0.06, 0.12, 'square', 0.045),
  oneup: () => seq([659, 784, 1319, 1047, 1175, 1568], 0.08, 0.12, 'square', 0.045),
  throw_: () => beep(520, 0.1, 'triangle', 0.07, -260),
  thud: () => beep(150, 0.08, 'triangle', 0.09, -60),
  splash: () => beep(700, 0.15, 'sine', 0.05, -500),
  cp: () => seq([659, 988], 0.08, 0.14, 'square', 0.045),
  clear: () => seq([523, 659, 784, 1047, 0, 784, 1047, 1319], 0.12, 0.18, 'square', 0.05),
  over: () => seq([392, 330, 262, 196], 0.2, 0.3, 'triangle', 0.08),
  tick: () => beep(1200, 0.03, 'square', 0.02)
};
