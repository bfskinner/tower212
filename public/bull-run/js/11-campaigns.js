"use strict";
/* The three ways to play, and the generator that builds a level for each opponent.
   Every level comes from a fixed seed, so it is the same level every time.  d = difficulty from 0 (gentle) to 1 (hardest). */
function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

function genLevel(sp) {
  const d = sp.d, th = THEMES[sp.theme], kind = th.bg || 'ground', W = Math.round(138 + d * 62);
  return build(W, sp.name, sp.theme, a => {
    const R = rng(sp.seed), ri = (lo, hi) => lo + Math.floor(R() * (hi - lo + 1)), pick = arr => arr[Math.floor(R() * arr.length)];
    const powers = ['shield', 'football', 'hooves', 'magnet', 'stampede']; let pw = ri(0, 4);
    const power = () => powers[pw++ % powers.length];
    const ground = sp.foes || [], fly = sp.fly || [];
    const walker = x => { if (ground.length) a.foe(pick(ground), x); else if (fly.length) a.foe(pick(fly), x, ri(9, 10)); };
    const flyer = (x, lo, hi) => { if (fly.length) a.foe(pick(fly), x, ri(lo || 6, hi || 9)); };
    const end = W - 26, cps = d > 0.8 ? [0.5] : [0.36, 0.68]; let x = 9, cpi = 0;
    const cpHere = () => { if (cpi < cps.length && x >= W * cps[cpi]) { a.cp(x + 1); cpi++; x += 4; return true; } return false; };

    if (kind === 'water') {                                   // swim past reef columns and hanging rock
      while (x < end) {
        if (cpHere()) continue;
        const r = R();
        if (r < 0.26) { const h = ri(2, 4 + Math.round(d * 2)); a.block(x + 2, 2, h); a.coins(x + 1, 11 - h, 4); x += 8; }
        else if (r < 0.48) { const h = ri(3, 6 + Math.round(d * 2)); a.hang(x + 2, 2, h); a.coins(x + 1, h + 1, 4); x += 8; }
        else if (r < 0.66) { const h1 = ri(2, 5), h2 = Math.min(ri(2, 5), 13 - h1 - (d > 0.6 ? 4 : 5)); a.hang(x + 3, 2, h1); a.block(x + 3, 2, h2); a.coins(x + 3, h1 + 1, 2); x += 9; }
        else if (r < 0.8) { a.q(x + 2, 8); a.q(x + 3, 8, power()); a.spikes(x + 5, ri(1, 2)); x += 9; }
        else { a.coins(x + 1, ri(4, 9), 5); walker(x + 3); x += 7; }
        if (R() < 0.3 + d * 0.4) flyer(x - 3, 4, 10);
        if (R() < d * 0.4) walker(x - 1);
      }
    } else if (kind === 'sky') {                              // hop across cloud blocks; falling is a lost life
      a.floor(0, 12); let row = 11, since = 0; x = 12;
      while (x < end - 6) {
        if (since >= (d > 0.7 ? 6 : 4) || (cpi < cps.length && x >= W * cps[cpi])) {      // a solid island to rest on
          const w = 9; a.floor(x + 2, w);
          if (cpi < cps.length && x >= W * cps[cpi]) { a.cp(x + 3); cpi++; }
          if (R() < 0.5) a.tunnel(x + 6, 2, { pop: R() < 0.4 + d * 0.5 }); else walker(x + 7);
          a.q(x + 4, 9, R() < 0.6 ? power() : 'coin'); x += w + 2; row = 11; since = 0; continue;
        }
        const gap = ri(2, 2 + (d > 0.5 ? 1 : 0)), up = ri(-1, 1) + (R() < d * 0.4 ? -1 : 0);
        row = clamp(row + up, 8, 11);
        if (d > 0.3 && R() < 0.2 + d * 0.15) { a.mover(x + 2, row, 2, 'x', 3, 1.1 + d * 0.6); a.plat(x + 9, row, 3); x += 11; }
        else { const w = ri(3, 5) - (d > 0.75 ? 1 : 0); a.plat(x + gap, row, w); if (w >= 4 && R() < 0.2 + d * 0.3 && ground.length) a.foe(pick(ground), x + gap + 2, row - 1); x += gap + w; }
        if (R() < 0.25 + d * 0.4) flyer(x - 1, row - 4, row - 2);
        since++;
      }
      a.floor(x + 2, W - x - 2);
    } else {                                                  // ground, desert, cave and underground
      if (kind === 'under') a.ceil(0, W, 2);
      if (kind === 'cave') for (let c = 0; c < W; c += 4) a.ceil(c, 4, 1 + Math.floor(rnd(c + sp.seed) * 2));
      let bonusIn = 0, bonusAt = Math.round(W * (0.2 + R() * 0.15)), last = '';
      const table = [['flat', 3], ['pit', 2.2 + d], ['spikes', (kind === 'desert' ? 2.4 : 1.4) + d], ['plats', 1.6], ['stairs', 1 + d], ['hurdle', 1.4], ['mover', d >= 0.3 ? 0.6 + d : 0], ['qrow', 1.5 - d * 0.6], ['tunnel', 1.3 + d * 0.7]];
      const total = table.reduce((s, t) => s + t[1], 0);
      while (x < end - 12) {                                  // leave room for the last staircase
        if (cpHere()) continue;
        if (!bonusIn && x >= bonusAt && x < end - 44) { bonusIn = x + 1; x += 5; continue; }
        if (bonusIn > 0 && x >= bonusIn + 16) { a.bonus(bonusIn, x + 1); bonusIn = -1; x += 5; continue; }
        let r = R() * total, seg = 'flat'; for (const t of table) { if ((r -= t[1]) < 0) { seg = t[0]; break; } }
        if (seg === last && seg !== 'flat') seg = 'flat'; last = seg;
        if (seg === 'flat') { const w = ri(6, 8); walker(x + 3); if (R() < 0.25 + d * 0.55) walker(x + 6); if (R() < 0.5) a.coins(x + 1, 11, 3); if (R() < 0.15 + d * 0.5) flyer(x + 4, 7, 9); x += w; }
        else if (seg === 'pit') { const w = ri(2, 2 + Math.round(d * 2)); a.pit(x + 2, w); a.coins(x + 2, 9, w); x += w + 5; }
        else if (seg === 'spikes') { const w = ri(1, 1 + Math.round(d * 2)); a.spikes(x + 2, w); a.coins(x + 2, 8, w); x += w + 5; }
        else if (seg === 'plats') { a.plat(x + 1, 10, 3); a.plat(x + 5, 7, 3); if (R() < 0.6) a.q(x + 6, 3, R() < 0.3 ? 'heart' : power()); walker(x + 6); x += 10; }
        else if (seg === 'stairs') { const h = ri(2, 3 + (d > 0.6 ? 1 : 0)), w = ri(2, 3); a.stairs(x + 1, h); a.pit(x + 1 + h, w); a.stairs(x + 1 + h + w, h, -1); x += 2 * h + w + 3; }
        else if (seg === 'hurdle') { a.block(x + 2, 2, ri(1, 3)); walker(x + 6); x += 8; }
        else if (seg === 'mover') { const w = ri(6, 8); a.pit(x + 2, w); a.mover(x + 3, 13, 2, 'x', w - 4, 1.1 + d * 0.7); a.coins(x + 4, 9, 3); x += w + 5; }
        else if (seg === 'qrow') { a.q(x + 2, 9); a.q(x + 3, 9, power()); a.q(x + 4, 9, R() < 0.4 ? 'multi' : 'coin'); walker(x + 6); x += 8; }
        else if (seg === 'tunnel') { a.tunnel(x + 2, ri(2, 3), { pop: R() < 0.35 + d * 0.55 }); if (R() < d) walker(x + 6); x += 7; }
      }
      a.stairs(W - 23, 3 + Math.round(d * 3));
    }
  }, { sub: sp.sub, accent: sp.accent, noFloor: kind === 'sky' });
}

/* name, where, world, accent colour (the opponent's colour on the brick blocks), rivals on the ground, rivals in the air */
const AMERICAN = [
  ['vs Charlotte', 'Charlotte, North Carolina', 'day', '#046a38', ['miner'], []],
  ['vs East Carolina', 'Greenville, North Carolina', 'storm', '#592a8a', ['pirate'], []],
  ['vs Florida Atlantic', 'Boca Raton, Florida', 'sky', '#003366', [], ['owl2']],
  ['vs UAB', 'Birmingham, Alabama', 'cave', '#1e6b52', [], ['dragon', 'bat']],
  ['vs Memphis', 'Memphis, Tennessee', 'sunset', '#003087', ['tiger'], []],
  ['vs Navy', 'Annapolis, Maryland', 'water', '#00205b', ['goat'], ['fish']],
  ['vs North Texas', 'Denton, Texas', 'day', '#00853e', [], ['eagle']],
  ['vs Rice', 'Houston, Texas', 'night', '#00205b', [], ['owl3']],
  ['vs Army', 'West Point, New York', 'under', '#2f323a', ['knight'], ['bat']],
  ['vs Temple', 'Philadelphia, Pennsylvania', 'storm', '#9d2235', [], ['owl']],
  ['vs UTSA', 'San Antonio, Texas', 'desert', '#0c2340', ['runner'], []],
  ['vs Tulane', 'New Orleans, Louisiana', 'water', '#006747', ['wave'], ['fish']],
  ['vs Tulsa', 'Tulsa, Oklahoma', 'sky', '#002d72', ['cane'], []],
  ['vs James Madison', 'Harrisonburg, Virginia', 'cave', '#450084', ['bulldog'], ['bat']],
  ['Home: South Florida', 'Tampa, Florida', 'gameday', null, ['tiger', 'pirate', 'knight', 'goat', 'runner'], ['owl', 'owl2']]
];
/* 2027: the four non-conference games are announced. The eight conference opponents were NOT announced when this was written
   (December 2026): weeks 5 to 12 below are placeholders. Edit these rows when the American Conference publishes the pairings. */
const SEASON27 = [
  ['Week 0: at Northern Illinois', 'DeKalb, Illinois', 'day', '#c8102e', ['husky'], []],
  ['Week 1: Louisville', 'Tampa, Florida', 'sunset', '#ad0000', [], ['cardinal']],
  ['Week 2: at Boise State', 'Boise, Idaho', 'desert', '#0033a0', ['bronco'], []],
  ['Week 3: Florida A&M', 'Tampa, Florida', 'day', '#f47a20', ['rattler'], []],
  ['Week 5: James Madison', 'placeholder opponent', 'cave', '#450084', ['bulldog'], ['bat']],
  ['Week 6: at Navy', 'placeholder opponent', 'water', '#00205b', ['goat'], ['fish']],
  ['Week 7: Charlotte', 'placeholder opponent', 'under', '#046a38', ['miner'], ['bat']],
  ['Week 8: at North Texas', 'placeholder opponent', 'sky', '#00853e', [], ['eagle']],
  ['Week 9: Rice', 'placeholder opponent', 'night', '#00205b', ['tiger'], ['owl3']],
  ['Week 10: at Tulsa', 'placeholder opponent', 'storm', '#002d72', ['cane', 'wave'], ['owl']],
  ['Week 11: at Florida Atlantic', 'placeholder opponent', 'sunset', '#cc0000', ['knight'], ['owl2']],
  ['Week 12: Memphis', 'placeholder opponent', 'gameday', '#003087', ['tiger', 'goat', 'knight'], ['owl']]
];
const mkLevels = (rows, seed0, diff) => rows.map((r, i) => () => genLevel({ name: r[0], sub: r[1], theme: r[2], accent: r[3], foes: r[4], fly: r[5], seed: seed0 + i * 7, d: diff(i, rows.length) }));
const CAMPAIGNS = {
  american: { title: 'Run Through the American', blurb: '15 levels, one for every American Conference team', levels: mkLevels(AMERICAN, 101, () => 0.5) },
  season: { title: 'Prepare for the 2027 Season', blurb: '12 games on the schedule, and each one is harder', levels: mkLevels(SEASON27, 501, (i, n) => 0.12 + 0.88 * i / (n - 1)) },
  classic: { title: 'Campus Classic', blurb: 'The original 5 levels to the water tower', levels: LEVELS }
};
const CAMP_ORDER = ['american', 'season', 'classic'];
