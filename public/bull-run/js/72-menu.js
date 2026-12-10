"use strict";
/* Start menu, name entry, the high score board and the frame painter. */
const MENU = CAMP_ORDER.map(k => ({ camp: k, title: CAMPAIGNS[k].title, blurb: CAMPAIGNS[k].blurb })).concat([{ title: 'High Scores', blurb: 'Fastest runs, with coins taking time off the clock' }]);
const POWER_DESC = { shield: 'Blocks one hit', stampede: 'Run straight through rivals', football: 'Press X or F to throw', hooves: 'Press jump again in the air', magnet: 'Pulls nearby coins to you', heart: 'One extra life' };
const TITLEVID = document.createElement('video');
TITLEVID.muted = true; TITLEVID.loop = true; TITLEVID.playsInline = true; TITLEVID.preload = 'auto'; TITLEVID.src = 'assets/title-loop.mp4';
TITLEVID.addEventListener('canplay', () => { TITLEVID.play().catch(() => {}); });
const menuBox = i => ({ x: VW / 2 - 270, y: 206 + i * 56, w: 540, h: 48 });

function openScores(camp) { G.state = 'scores'; G.board = camp || G.board || 'american'; Scores.load(G.board); }
function finishRun() {
  G.state = 'entry'; sfx.clear();
  let n = ''; try { n = localStorage.getItem('bullrun.name') || ''; } catch (e) { /* none saved */ }
  G.name = n; G.result = { ticks: G.run.ticks, coins: G.coins, lost: G.run.lost };
}
function submitScore() {
  const name = G.name.trim().slice(0, 12); if (!name) return;
  Scores.save(G.camp, Object.assign({ name, date: Date.now() }, G.result)); G.state = 'scores'; G.board = G.camp; G.mine = name;
}
function menuPress(code) {
  const s = G.state, ok = code === 'Enter' || code === 'Space';
  if (s === 'title') {
    if (code === 'ArrowUp' || code === 'KeyW') { G.menu = (G.menu + MENU.length - 1) % MENU.length; sfx.tick(); }
    else if (code === 'ArrowDown' || code === 'KeyS') { G.menu = (G.menu + 1) % MENU.length; sfx.tick(); }
    else if (ok) { const m = MENU[G.menu]; if (m.camp) startGame(m.camp); else openScores(); }
    return true;
  }
  if (s === 'scores') {
    const i = CAMP_ORDER.indexOf(G.board);
    if (code === 'ArrowLeft' || code === 'KeyA') openScores(CAMP_ORDER[(i + CAMP_ORDER.length - 1) % CAMP_ORDER.length]);
    else if (code === 'ArrowRight' || code === 'KeyD') openScores(CAMP_ORDER[(i + 1) % CAMP_ORDER.length]);
    else if (ok || code === 'Escape') G.state = 'title';
    return true;
  }
  if (s === 'entry') { if (code === 'Enter') submitScore(); else if (code === 'Backspace') G.name = G.name.slice(0, -1); return true; }
  if (s === 'gameover') { if (ok) G.state = 'title'; return true; }
  return false;
}
function typed(key) { if (G.state === 'entry' && key.length === 1 && /[A-Za-z0-9 .'-]/.test(key) && G.name.length < 12) G.name += key.toUpperCase(); }
function onTap(x, y) {
  if (G.state === 'title') { for (let i = 0; i < MENU.length; i++) { const b = menuBox(i); if (x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h) { G.menu = i; press('Enter'); return true; } } return true; }
  if (G.state === 'scores') { if (y > 150 && y < 200 && x < VW / 2 - 60) press('ArrowLeft'); else if (y > 150 && y < 200 && x > VW / 2 + 60) press('ArrowRight'); else press('Enter'); return true; }
  if (G.state === 'entry') { const n = window.prompt('Your name for the high score board (up to 12 letters)', G.name || ''); if (n) { G.name = n.toUpperCase().replace(/[^A-Z0-9 .'-]/g, '').slice(0, 12); submitScore(); } return true; }
  return false;
}

function drawTitle() {
  const B = buildBackground('day'), S = buildTiles('day'), tick = G.tick, cam = tick * 1.6, gy = 486;
  if (TITLEVID.readyState >= 2 && TITLEVID.videoWidth) { ctx.drawImage(TITLEVID, 0, 0, VW, VH); ctx.fillStyle = vgrad(ctx, 0, VH, ['rgba(0,40,28,.55)', 'rgba(0,40,28,.15)', 'rgba(0,40,28,.45)']); ctx.fillRect(0, 0, VW, VH); }
  else drawBackground(B, cam, tick);
  groundStrip(S, cam, gy);
  const chase = ['tiger', 'pirate', 'husky', 'runner', 'goat', 'knight'];
  chase.forEach((t, i) => { const f = FOES[t]; drawRival({ t, x: 30 + i * 46 + Math.sin(tick * 0.05 + i) * 6, y: gy - f.h, w: f.w, h: f.h, dir: 1, hp: f.hp || 1, st: t === 'goat' ? 'charge' : 'walk', ph: i * 2, grounded: true }, tick); });
  drawRival({ t: 'owl', x: 120 + Math.sin(tick * 0.03) * 40, y: 400 + Math.sin(tick * 0.07) * 10, w: 30, h: 24, dir: 1, ph: 1 }, tick);
  const hero = { x: 348, y: gy - 40, w: 24, h: 40, face: 1, onGround: true, vx: 4, vy: 0, anim: tick * 0.3, squash: 0, throwT: 0, stampede: 0 };
  ctx.save(); ctx.translate(360, gy); ctx.scale(1.5, 1.5); ctx.translate(-360, -gy); drawHero(hero, tick, 'play'); ctx.restore();
  logo('BULL RUN', VW / 2, 124, 92);
  label('RACE TO THE WATER TOWER', VW / 2, 166, 24, '#fff');
  MENU.forEach((m, i) => {
    const b = menuBox(i), on = i === G.menu;
    rrect(ctx, b.x, b.y, b.w, b.h, 14); fs(ctx, on ? 'rgba(0,103,71,.96)' : 'rgba(0,52,36,.80)', on ? C.brgold : 'rgba(207,196,147,.7)', on ? 3 : 1.5);
    if (on) { const k = Math.sin(tick * 0.12) * 3; poly(ctx, [[b.x + 16 + k, b.y + 14], [b.x + 30 + k, b.y + 24], [b.x + 16 + k, b.y + 34]]); fs(ctx, C.brgold, C.ink, 1.2); }
    label(m.title, b.x + 44, b.y + 23, 21, on ? '#ffe36a' : '#fff', 'left'); label(m.blurb, b.x + 44, b.y + 40, 12.5, on ? '#fff' : C.gold, 'left');
  });
  label('↑ ↓ and Enter, or tap   ·   Move ← →   Jump Space   Run Shift   Throw X   Enter a tunnel ↓   Pause P   Mute M', VW / 2, 530, 12, '#fff');
}

function drawScores() {
  drawTitleBack();
  ctx.fillStyle = 'rgba(0,30,21,.62)'; ctx.fillRect(0, 0, VW, VH);
  rrect(ctx, 110, 44, 740, 472, 22); fs(ctx, 'rgba(0,64,44,.94)', C.gold, 3);
  logo('HIGH SCORES', VW / 2, 112, 46);
  label('◀', VW / 2 - 250, 172, 22, C.brgold); label('▶', VW / 2 + 250, 172, 22, C.brgold);
  label(CAMPAIGNS[G.board].title, VW / 2, 172, 22, '#ffe36a');
  const list = Scores.boards[G.board] || [], cols = [150, 200, 470, 590, 690, 800];
  ['#', 'NAME', 'FINAL', 'CLOCK', 'COINS', 'LIVES LOST'].forEach((h, i) => label(h, cols[i], 206, 13, C.gold, i < 2 ? 'left' : 'right'));
  if (!list.length) label(Scores.busy ? 'Loading…' : 'No runs yet. Finish every level to get on the board.', VW / 2, 300, 18, '#fff');
  list.slice(0, 10).forEach((e, i) => {
    const y = 232 + i * 24, me = e.name === G.mine, col = me ? '#ffe36a' : '#fff', s = Math.round(e.ticks / 60);
    if (i % 2 === 0) { rrect(ctx, 136, y - 17, 688, 23, 6); fs(ctx, 'rgba(255,255,255,.06)'); }
    label('' + (i + 1), cols[0], y, 16, col, 'left'); label(e.name, cols[1], y, 16, col, 'left');
    label(Scores.clock(Scores.final(e)), cols[2], y, 16, col, 'right'); label(Scores.clock(s), cols[3], y, 15, col, 'right');
    label('' + e.coins, cols[4], y, 15, col, 'right'); label(e.lost ? '' + e.lost : 'none', cols[5], y, 15, e.lost ? col : '#8dffb8', 'right');
  });
  label('Final time = clock time minus 1 second per coin.  Ties: fewer lives lost wins.', VW / 2, 478, 13, C.gold);
  label(Scores.online === false ? 'Saved on this device only: the site score service was not reached' : Scores.online ? 'Scores are saved on this site' : '', VW / 2, 497, 12, '#fff');
  label('← → change board     Enter to go back', VW / 2, 536, 13, '#fff');
}
function drawTitleBack() { drawBackground(buildBackground('day'), G.tick * 0.6, G.tick); }

function drawEntry() {
  const r = G.result, s = Math.round(r.ticks / 60);
  panel('YOU MADE IT!', [CAMPAIGNS[G.camp].title, 'Clock ' + Scores.clock(s) + '     Coins ' + r.coins + '     Lives lost ' + (r.lost || 'none'), 'Final time ' + Scores.clock(Scores.final(r)), 'Name: ' + G.name + (G.tick % 40 < 22 ? '_' : ' ')], 'Type your name and press Enter (or tap)');
}

function drawBanner() {                                    // what you just picked up and how to use it
  const b = G.banner; if (!b) return;
  const k = Math.min(1, (170 - b.t) / 10, b.t / 14), y = 92 - (1 - k) * 60;
  ctx.globalAlpha = k; rrect(ctx, VW / 2 - 190, y, 380, 50, 16); fs(ctx, 'rgba(0,64,44,.93)', C.brgold, 2.5);
  circ(ctx, VW / 2 - 160, y + 25, 19); fs(ctx, '#fffdf2', C.gold, 2); drawIcon(b.kind, VW / 2 - 160, y + 25, 1.0);
  label(POWER_NAME[b.kind], VW / 2 - 130, y + 23, 19, '#ffe36a', 'left'); label(POWER_DESC[b.kind], VW / 2 - 130, y + 41, 13.5, '#fff', 'left');
  ctx.globalAlpha = 1;
}

function draw() {
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.globalAlpha = 1;
  if (G.state === 'title') { drawTitle(); return; }
  if (G.state === 'scores') { drawScores(); return; }
  drawWorld();
  const n = G.levels.length;
  if (G.state === 'intro') { const r = G.L.rivals, rows = [G.L.name]; if (G.L.sub) rows.push(G.L.sub); if (r.length) rows.push('Rivals: ' + r.slice(0, 4).join(', ')); rows.push('Lives: ' + G.lives); panel('LEVEL ' + (G.li + 1) + ' OF ' + n, rows); }
  else if (G.state === 'pause') panel('PAUSED', ['Press P to keep running', 'M turns sound ' + (muted ? 'on' : 'off')]);
  else if (G.state === 'clear' && G.slid && G.t > 40) { logo('LEVEL CLEAR!', VW / 2, 170, 60); label('Time bonus  ' + G.tally * 10, VW / 2, 214, 24, '#fff'); }
  else if (G.state === 'gameover') panel('GAME OVER', ['Reached level ' + (G.li + 1) + ' of ' + n, 'Score: ' + G.score + '     Coins: ' + G.coins, 'Only finished runs go on the board'], 'Press Enter to return to the menu');
  else if (G.state === 'entry') drawEntry();
}
