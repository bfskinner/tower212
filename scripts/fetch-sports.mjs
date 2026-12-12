// Pulls schedules and results for every sport in src/data/sports.yml from the
// text-only schedule pages on GoUSFBulls.com (no key needed) and writes
// src/data/sports.json. Football stays on ESPN (scripts/fetch-schedule.mjs).
// Only rewrites the file when something changed, and keeps a sport's last good
// schedule when its page does not answer.

import { readFile, writeFile } from 'node:fs/promises';
import * as yaml from 'js-yaml';

const CONFIG = new URL('../src/data/sports.yml', import.meta.url);
const OUT = new URL('../src/data/sports.json', import.meta.url);
const SITE = 'https://gousfbulls.com';
const TZ = 'America/New_York';
const HEADERS = {
  'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36',
  accept: 'text/html,application/xhtml+xml',
  'accept-language': 'en-US,en;q=0.9',
};

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

// ---------- HTML helpers ----------

const ENTITIES = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', ndash: '–', mdash: '-' };
export const decode = (s) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);
const text = (html) => decode(html.replace(/<!--.*?-->/gs, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const cells = (row, tag) => [...row.matchAll(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, 'g'))].map((m) => text(m[1]));

// ---------- Dates and times (GoUSFBulls lists Eastern times without a year) ----------

// Minutes to add to Eastern wall-clock time to get UTC on a given day (300 or 240).
function etOffset(y, m, d) {
  const probe = new Date(Date.UTC(y, m, d, 12));
  const name = new Intl.DateTimeFormat('en-US', { timeZone: TZ, timeZoneName: 'shortOffset' })
    .formatToParts(probe)
    .find((p) => p.type === 'timeZoneName')?.value; // "GMT-5"
  const h = Number(/GMT([+-]\d+)/.exec(name ?? '')?.[1] ?? -5);
  return -h * 60;
}

// "7:00 PM", "7 p.m.", "12:30 p.m.", "Noon", "TBA", "" -> { h, min } or null
export function parseTime(raw) {
  const s = raw.toLowerCase().replace(/\s+/g, ' ').trim();
  if (/^noon\b/.test(s)) return { h: 12, min: 0 };
  if (/^midnight\b/.test(s)) return { h: 0, min: 0 };
  const m = /^(\d{1,2})(?::(\d{2}))?\s*([ap])\.?\s*m\.?/.exec(s);
  if (!m) return null;
  let h = Number(m[1]) % 12;
  if (m[3] === 'p') h += 12;
  return { h, min: Number(m[2] ?? 0) };
}

// "Feb 19 (Fri)" or "Feb 19-21 (Fri-Sun)" -> { m, d, dow }
export function parseDay(raw) {
  const m = /([a-z]{3})[a-z]*\.?\s+(\d{1,2})/i.exec(raw);
  if (!m) return null;
  const mi = MONTHS.indexOf(m[1].toLowerCase());
  if (mi < 0) return null;
  const w = /\(\s*([a-z]{3})/i.exec(raw);
  return { m: mi, d: Number(m[2]), dow: w ? DAYS.indexOf(w[1].toLowerCase()) : -1 };
}

// Pick the year for each row. The weekday in parentheses settles it almost always;
// otherwise the rows run in date order, so the year follows the row before it.
export function assignYears(days, now = new Date()) {
  const y0 = now.getUTCFullYear();
  let prev = null; // { y, m }
  return days.map((p) => {
    if (!p) return null;
    const fits = [y0 - 1, y0, y0 + 1].filter((y) => p.dow >= 0 && new Date(Date.UTC(y, p.m, p.d)).getUTCDay() === p.dow);
    let y;
    if (fits.length === 1) y = fits[0];
    else if (prev) y = p.m < prev.m - 1 ? prev.y + 1 : prev.y;
    else {
      // First row with no weekday help: the season that sits closest to today.
      const cands = fits.length ? fits : [y0 - 1, y0, y0 + 1];
      y = cands.reduce((a, b) => (Math.abs(Date.UTC(b, p.m, p.d) - now) < Math.abs(Date.UTC(a, p.m, p.d) - now) ? b : a));
    }
    prev = { y, m: p.m };
    return y;
  });
}

function toISO(y, day, time) {
  const t = time ?? { h: 12, min: 0 };
  const ms = Date.UTC(y, day.m, day.d, t.h, t.min) + etOffset(y, day.m, day.d) * 60e3;
  return new Date(ms).toISOString().replace(/:00\.000Z$/, 'Z');
}

// ---------- Cleanup ----------

export const shortName = (s) =>
  s
    .replace(/^the\s+/i, '')
    .replace(/^University of\s+/i, '')
    .replace(/\s+University$/i, '')
    .replace(/\s+/g, ' ')
    .trim();

function splitLocation(raw) {
  // Golf lists "Course | City".
  const bar = raw.split(/\s+\|\s+/);
  if (bar.length === 2) return { city: bar[1].trim(), venue: bar[0].trim() };
  const m = /^(.*?)\s*\(([^)]*)\)\s*$/.exec(raw);
  if (!m) return { city: raw.trim(), venue: '' };
  return { city: m[1].replace(/[,\s]+$/, '').trim(), venue: m[2].trim() };
}

// "W 19-9", "L, 3-4 (10)", "T 2-2" -> parts. "-", "N -", "" -> nothing.
export function parseResult(raw) {
  const s = raw.replace(/\s+/g, ' ').trim();
  const m = /^([WLT])\s*,?\s*(\d+)\s*[-–]\s*(\d+)\s*(.*)$/i.exec(s);
  if (m) return { result: m[1].toUpperCase(), usScore: Number(m[2]), themScore: Number(m[3]), note: m[4].replace(/[()]/g, '').trim() };
  if (!s || /^(N\s*)?[-–]?$/i.test(s)) return null;
  return { text: s.replace(/^N\s+/i, '') };
}

// ---------- One sport ----------

export function parseSchedule(html, sport, now = new Date()) {
  const table = /<table\b[\s\S]*?<\/table>/i.exec(html)?.[0];
  if (!table) return [];
  const head = cells(/<thead\b[\s\S]*?<\/thead>/i.exec(table)?.[0] ?? '', 'th').map((h) => h.toLowerCase());
  const col = (...names) => head.findIndex((h) => names.some((n) => h.includes(n)));
  const ix = {
    date: col('date'),
    time: col('time'),
    at: col('at'),
    opp: col('opponent', 'event', 'name'),
    loc: col('location'),
    facility: col('facility', 'course'),
    tour: col('tournament'),
    res: col('result'),
  };
  if (head[ix.at] !== 'at') ix.at = head.findIndex((h) => h === 'at');
  const body = /<tbody\b[\s\S]*?<\/tbody>/i.exec(table)?.[0] ?? table;
  const rows = [...body.matchAll(/<tr\b[\s\S]*?<\/tr>/gi)].map((m) => cells(m[0], 'td')).filter((c) => c.length >= 4);
  const get = (c, i) => (i >= 0 ? c[i] ?? '' : '');

  const days = rows.map((c) => parseDay(get(c, ix.date)));
  const years = assignYears(days, now);
  const seen = new Map();

  return rows
    .map((c, i) => {
      const day = days[i];
      if (!day) return null;
      const time = parseTime(get(c, ix.time));
      const date = toISO(years[i], day, time);
      const at = get(c, ix.at).toLowerCase();
      const opponent = shortName(get(c, ix.opp)) || 'TBA';
      const loc = splitLocation(get(c, ix.loc));
      const venue = loc.venue || get(c, ix.facility);
      const tournament = get(c, ix.tour);
      const r = parseResult(get(c, ix.res));
      const started = new Date(date).getTime() < now.getTime() - 6 * 3600e3;
      const state = r ? 'post' : started ? 'past' : 'pre';
      // A stable id, so the same game keeps its id from one run to the next.
      const ymd = `${years[i]}-${String(day.m + 1).padStart(2, '0')}-${String(day.d).padStart(2, '0')}`;
      const base = `${sport.key}-${ymd}-${opponent.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
      const n = (seen.get(base) ?? 0) + 1;
      seen.set(base, n);
      return {
        id: n > 1 ? `${base}-${n}` : base,
        date,
        timeTBD: !time,
        home: at === 'home',
        neutral: at === 'neutral',
        opponent,
        venue,
        city: loc.city,
        tournament: tournament && tournament !== opponent ? tournament : '',
        state,
        result: r?.result ?? null,
        usScore: r?.usScore ?? null,
        themScore: r?.themScore ?? null,
        note: r?.note || r?.text || '',
      };
    })
    .filter(Boolean)
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

const recordOf = (games) => {
  const w = games.filter((g) => g.result === 'W').length;
  const l = games.filter((g) => g.result === 'L').length;
  const t = games.filter((g) => g.result === 'T').length;
  return w + l + t ? `${w}-${l}${t ? `-${t}` : ''}` : '';
};

const seasonOf = (games) => {
  const ys = [...new Set(games.map((g) => Number(g.date.slice(0, 4))))].sort();
  if (!ys.length) return '';
  return ys.length === 1 ? String(ys[0]) : `${ys[0]}-${String(ys.at(-1)).slice(2)}`;
};

// The official record from ESPN when the sport lists one (it leaves out exhibitions,
// which GoUSFBulls's text schedule does not mark). Empty string when ESPN has none.
async function espnRecord(sport) {
  if (!sport.espn) return '';
  const [league, id] = [sport.espn.replace(/\/\d+$/, ''), /\/(\d+)$/.exec(sport.espn)?.[1]];
  for (const host of ['https://site.api.espn.com', 'https://site.web.api.espn.com']) {
    try {
      const res = await fetch(`${host}/apis/site/v2/sports/${league}/teams/${id}/schedule`, {
        headers: { ...HEADERS, accept: 'application/json', referer: 'https://www.espn.com/' },
        signal: AbortSignal.timeout(20000),
      });
      if (!res.ok) continue;
      const team = (await res.json()).team ?? {};
      if (!/south florida/i.test(team.displayName ?? '')) {
        console.log(`  ESPN ${sport.espn} is ${team.displayName}, not USF. Check the espn id in sports.yml.`);
        return '';
      }
      return /^0-0/.test(team.recordSummary ?? '') ? '' : team.recordSummary || '';
    } catch {}
  }
  return '';
}

async function fetchSport(sport) {
  const url = `${SITE}/sports/${sport.slug}/schedule/text`;
  let html;
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(30000) });
      if (!res.ok) throw new Error(`${res.status} ${url}`);
      html = await res.text();
      break;
    } catch (err) {
      if (attempt >= 3) throw err;
      await new Promise((r) => setTimeout(r, 3000 * attempt));
    }
  }
  const games = parseSchedule(html, sport);
  if (!games.length) throw new Error(`no games found at ${url}`);
  return {
    key: sport.key,
    name: sport.name,
    scored: sport.scored !== false,
    season: seasonOf(games),
    record: sport.scored === false ? '' : (await espnRecord(sport)) || recordOf(games),
    link: `${SITE}/sports/${sport.slug}/schedule`,
    games,
  };
}

// ---------- Main ----------

async function main() {
  const config = yaml.load(await readFile(CONFIG, 'utf8'));
  let prev = null;
  try {
    prev = JSON.parse(await readFile(OUT, 'utf8'));
  } catch {}
  const prevByKey = new Map((prev?.sports ?? []).map((s) => [s.key, s]));

  const sports = [];
  for (const sport of config.sports ?? []) {
    try {
      const s = await fetchSport(sport);
      sports.push(s);
      console.log(`${sport.name}: ${s.games.length} games, season ${s.season}${s.record ? `, record ${s.record}` : ''}.`);
    } catch (err) {
      const old = prevByKey.get(sport.key);
      if (old) sports.push({ ...old, name: sport.name, scored: sport.scored !== false });
      console.log(`${sport.name}: ${err.message}. ${old ? 'Kept the last good schedule.' : 'Skipped.'}`);
    }
  }

  const next = { sports };
  const strip = (o) => JSON.stringify({ ...o, updatedAt: undefined });
  if (prev && strip(prev) === strip(next)) {
    console.log('Sports unchanged.');
  } else if (!sports.length) {
    console.log('No sports came back. Leaving sports.json alone.');
  } else {
    await writeFile(OUT, JSON.stringify({ updatedAt: new Date().toISOString(), ...next }, null, 2) + '\n');
    console.log(`sports.json updated: ${sports.length} sports.`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
