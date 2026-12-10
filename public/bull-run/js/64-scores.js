"use strict";
/* High scores. Ranked by final time: the clock time for the whole run, minus one second for every coin.
   Ties go to the run that lost fewer lives. Scores are sent to the site's score service (see server/README.md)
   and are always kept in this browser too, so the board still works if the service cannot be reached. */
const SCORE_API = (window.BULLRUN && window.BULLRUN.scoreApi) || 'api/scores';
const SB = (window.BULLRUN && window.BULLRUN.supabase) || null;      // { url, key }: use a Supabase table instead (server/supabase.sql)
const sbHead = () => ({ apikey: SB.key, Authorization: 'Bearer ' + SB.key, 'Content-Type': 'application/json', Prefer: 'return=minimal' });
async function remoteLoad(b) {
  const r = SB ? await fetch(SB.url + '/rest/v1/bull_run_scores?board=eq.' + b + '&select=name,ticks,coins,lost,created_at&order=final_s.asc,lost.asc,created_at.asc&limit=50', { headers: sbHead(), cache: 'no-store' })
    : await fetch(SCORE_API + '?board=' + b, { cache: 'no-store' });
  if (!r.ok) throw 0; const j = await r.json(); if (!Array.isArray(j)) throw 0;
  return j.map(e => ({ name: e.name, ticks: e.ticks, coins: e.coins, lost: e.lost, date: e.date || Date.parse(e.created_at) || 0 }));
}
async function remoteSave(b, e) {
  const body = JSON.stringify({ board: b, name: e.name, ticks: e.ticks, coins: e.coins, lost: e.lost });
  const r = SB ? await fetch(SB.url + '/rest/v1/bull_run_scores', { method: 'POST', headers: sbHead(), body }) : await fetch(SCORE_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
  return r.ok;
}
const Scores = {
  boards: {}, online: null, busy: false,
  final: e => Math.max(0, Math.round(e.ticks / 60) - e.coins),
  clock: s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'),
  sort(list) {
    const seen = {}, id = e => [e.name, e.ticks, e.coins, e.lost].join('|');   // the same run from this browser and from the site counts once
    return list.filter(e => e && typeof e.name === 'string' && e.ticks > 0 && !seen[id(e)] && (seen[id(e)] = 1))
      .sort((a, b) => Scores.final(a) - Scores.final(b) || a.lost - b.lost || a.date - b.date).slice(0, 50);
  },
  local(b) { try { return JSON.parse(localStorage.getItem('bullrun.scores.' + b) || '[]'); } catch (e) { return []; } },
  async load(b) {
    let list = Scores.local(b); Scores.busy = true;
    try { list = list.concat(await remoteLoad(b)); Scores.online = true; }
    catch (e) { Scores.online = false; }
    Scores.busy = false; return (Scores.boards[b] = Scores.sort(list));
  },
  async save(b, e) {
    try { localStorage.setItem('bullrun.scores.' + b, JSON.stringify(Scores.sort(Scores.local(b).concat([e])))); localStorage.setItem('bullrun.name', e.name); } catch (err) { /* private mode */ }
    Scores.boards[b] = Scores.sort((Scores.boards[b] || []).concat([e]));
    try { Scores.online = await remoteSave(b, e); } catch (err) { Scores.online = false; }
    return Scores.load(b);
  }
};
