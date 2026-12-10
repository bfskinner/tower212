"use strict";
/* Rival behaviour: walkers, surging waves, hoppers, chargers, armoured knights, flyers. */
function updateFoes(prevBottom) {
  const L = G.L, p = G.p;
  for (const e of L.en) {
    if (!e.alive) continue;
    if (e.dead) { e.dead.t--; if (e.dead.mode === 'flip') { e.vy += 0.5; e.y += e.vy; e.x += e.dead.vx; } if (e.dead.t <= 0) e.alive = false; continue; }
    if (e.x > G.cam + VW + 140 || e.x < G.cam - 460) continue;
    const f = FOES[e.t];
    if (e.hitT > 0) e.hitT--;
    if (f.kind === 'pop') {                               // rises out of its tunnel, waits, sinks; stays down while the hero is close
      const c = (G.tick + e.ph) % 260, near = Math.abs(p.x + p.w / 2 - (e.x + e.w / 2)) < 58;
      if (c === 100 && near) e.ph = (e.ph + 259) % 260;
      const k = c < 100 ? 0 : c < 130 ? (c - 100) / 30 : c < 210 ? 1 : c < 240 ? 1 - (c - 210) / 30 : 0;
      e.y = e.baseY - e.h * k; e.k = k;
    } else if (f.kind === 'fly') {
      const ph = (G.tick + e.ph * 20) * 0.022;
      e.x = e.hx + Math.sin(ph) * e.range; e.y = e.hy + Math.sin((G.tick + e.ph * 9) * 0.07) * 12; e.dir = Math.cos(ph) >= 0 ? 1 : -1;
    } else {
      e.vy = Math.min(e.vy + 0.6, 14);
      const fr = moveY(e, e.vy); e.grounded = !!(fr && fr.floor);
      if (e.grounded) e.vy = 0;
      const dx = (p.x + p.w / 2) - (e.x + e.w / 2);
      if (f.kind === 'walk') {
        let sp = f.speed * (e.hp < (f.hp || 1) ? 2 : 1);
        if (f.surge) sp *= 0.5 + 1.1 * Math.abs(Math.sin(G.tick * 0.045 + e.ph));
        e.vx = e.dir * sp;
      } else if (f.kind === 'hop') {
        if (e.grounded) {
          e.vx = e.dir * f.speed * 0.6;
          if (--e.tm <= 0) { e.vy = -9.5; e.tm = 70 + Math.floor(rnd(e.ph + G.tick) * 40); if (Math.abs(dx) < 320) e.dir = dx > 0 ? 1 : -1; }
        } else e.vx = e.dir * f.speed * 1.5;
      } else if (f.kind === 'charge') {
        const see = Math.abs(dx) < 240 && Math.sign(dx) === e.dir && Math.abs((p.y + p.h) - (e.y + e.h)) < 46;
        if (e.st === 'walk') { e.vx = e.dir * f.speed; if (see && e.grounded) { e.st = 'windup'; e.tm = 36; } }
        else if (e.st === 'windup') { e.vx = 0; if (--e.tm <= 0) { e.st = 'charge'; e.tm = 95; } }
        else if (e.st === 'charge') { e.vx = e.dir * 4.3; if (G.tick % 4 === 0) puff(e.x + e.w / 2 - e.dir * 12, e.y + e.h); if (--e.tm <= 0) { e.st = 'rest'; e.tm = 40; } }
        else { e.vx = 0; if (--e.tm <= 0) e.st = 'walk'; }
      }
      if (e.hitT > 0) e.vx = 0;
      let turned = moveX(e, e.vx);
      if (!turned && e.grounded && e.vx !== 0) {
        const ac = Math.floor((e.vx > 0 ? e.x + e.w + 2 : e.x - 2) / T), br = Math.floor((e.y + e.h + 2) / T);
        if (!solid(ac, br)) turned = true;
      }
      if (turned) { e.dir = -e.dir; if (f.kind === 'charge' && e.st === 'charge') { e.st = 'rest'; e.tm = 45; } }
      if (e.y > VH + 80) { e.alive = false; continue; }
    }
    if ((f.kind === 'pop' && e.k < 0.2) || !hit(p, e)) continue;
    if (p.stampede > 0) { killFoe(e, 'flip'); continue; }
    if (p.vy > 0 && prevBottom <= e.y + e.h * 0.55 + 4 && !f.spiky) {
      if (e.hp > 1) { e.hp--; e.hitT = 14; sfx.clank(); burst(e.x + e.w / 2, e.y + 4, 8, ['#5c626e', '#e9b93a', '#2f323a'], 7); addScore(100, e.x + e.w / 2, e.y - 6); }
      else killFoe(e, 'squash');
      p.vy = inJump() ? -12 : -8.5; p.jumping = false; p.y = Math.min(p.y, e.y - p.h + 6); G.shake = Math.max(G.shake, 3);
      if (p.hooves) p.airJump = 1;
    } else hurt();
    if (G.state !== 'play') return;
  }
}
