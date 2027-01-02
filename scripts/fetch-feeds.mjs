// Pulls every podcast and news feed listed in src/data/sources.yml and writes
// src/data/feeds.json. Run twice a day by .github/workflows/update-data.yml.
// The file is only rewritten when the episode or headline list changes, so the
// workflow commits (and Render redeploys) only when there is something new.

import { readFile, writeFile } from 'node:fs/promises';
import * as yaml from 'js-yaml';
import { XMLParser } from 'fast-xml-parser';
import { sectionOf } from '../src/lib/sections.mjs';

const SOURCES = new URL('../src/data/sources.yml', import.meta.url);
const OUT = new URL('../src/data/feeds.json', import.meta.url);
const PER_SOURCE = 20;
const MAX_PODCASTS = 60;
const MAX_NEWS = 100;
const MAX_PORTAL = 40;
const MAX_AGE_DAYS = 90; // older headlines (stale pages that searches resurface) are skipped
const UA = 'Tower212FeedBot/1.0 (+https://www.tower212.com)';

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@',
  textNodeName: '#text',
  cdataPropName: '#text',
});

const text = (v) => {
  if (v == null) return '';
  if (typeof v === 'string' || typeof v === 'number') return String(v).trim();
  if (Array.isArray(v)) return text(v[0]);
  return text(v['#text'] ?? '');
};
const arr = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
const stripHtml = (s) => s.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const decode = (s) =>
  s.replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

async function get(url, as = 'text') {
  const res = await fetch(url, { headers: { 'user-agent': UA, accept: '*/*' }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return as === 'json' ? res.json() : res.text();
}

// iHeart shows have no public RSS; their public API lists episodes.
async function fetchIheart(src) {
  const data = await get(
    `https://us.api.iheart.com/api/v3/podcast/podcasts/${encodeURIComponent(src.iheart_id)}/episodes?limit=50&sortBy=startDate-desc`,
    'json',
  );
  return (data.data ?? []).map((e) => ({
    title: decode(stripHtml(e.title ?? '')),
    description: decode(stripHtml(e.description ?? '')),
    link: src.link,
    date: new Date(e.startDate).toISOString(),
    audio: null,
    duration: e.duration ? String(e.duration) : null,
    podcastImage: e.imageUrl || null,
  }));
}

async function resolvePodcastFeed(src) {
  if (src.feed) return { feed: src.feed };
  if (src.apple_id) {
    const data = await get(`https://itunes.apple.com/lookup?id=${encodeURIComponent(src.apple_id)}&entity=podcast`, 'json');
    const hit = data.results?.find((r) => r.feedUrl);
    if (!hit) throw new Error('Apple lookup returned no feed');
    return { feed: hit.feedUrl, artwork: hit.artworkUrl600 };
  }
  if (src.apple_search) {
    const data = await get(
      `https://itunes.apple.com/search?media=podcast&limit=10&term=${encodeURIComponent(src.apple_search)}`,
      'json',
    );
    const want = src.apple_search.toLowerCase().trim();
    const hit = data.results?.find((r) => r.feedUrl && r.collectionName?.toLowerCase().trim() === want);
    if (!hit) throw new Error(`No exact Apple match for "${src.apple_search}"`);
    return { feed: hit.feedUrl, artwork: hit.artworkUrl600 };
  }
  throw new Error('Needs feed, apple_id, or apple_search');
}

function parseFeed(xml) {
  const doc = parser.parse(xml);
  if (doc.rss) {
    const ch = doc.rss.channel;
    const chImage = ch['itunes:image']?.['@href'] || text(ch.image?.url);
    return arr(ch.item).map((it) => ({
      title: decode(stripHtml(text(it.title))),
      description: decode(stripHtml(text(it.description) || text(it['itunes:summary']))).slice(0, 600),
      link: text(it.link) || it.enclosure?.['@url'] || text(it.guid),
      date: new Date(text(it.pubDate) || text(it['dc:date']) || Date.now()).toISOString(),
      audio: it.enclosure?.['@url'] || null,
      duration: text(it['itunes:duration']) || null,
      image:
        (String(it.enclosure?.['@type'] ?? '').startsWith('image') ? it.enclosure['@url'] : null) ||
        arr(it['media:content']).find((m) => m?.['@url'] && (m['@medium'] === 'image' || /\.(jpe?g|png|webp)/i.test(m['@url'])))?.['@url'] ||
        it['media:thumbnail']?.['@url'] ||
        null,
      podcastImage: it['itunes:image']?.['@href'] || chImage || null,
      source: text(it.source) || null,
    }));
  }
  if (doc.feed) {
    return arr(doc.feed.entry).map((e) => {
      const link = arr(e.link).find((l) => !l['@rel'] || l['@rel'] === 'alternate') || arr(e.link)[0];
      return {
        title: decode(stripHtml(text(e.title))),
        link: link?.['@href'] || '',
        date: new Date(text(e.published) || text(e.updated) || Date.now()).toISOString(),
        audio: null,
        duration: null,
        image: null,
        source: null,
      };
    });
  }
  throw new Error('Not an RSS or Atom feed');
}

function formatDuration(d) {
  if (!d) return null;
  if (/^\d+$/.test(d)) {
    const s = Number(d);
    return s >= 3600 ? `${Math.floor(s / 3600)} hr ${Math.round((s % 3600) / 60)} min` : `${Math.max(1, Math.round(s / 60))} min`;
  }
  const parts = d.split(':').map(Number);
  if (parts.some(Number.isNaN)) return null;
  const secs = parts.reduce((a, b) => a * 60 + b, 0);
  return formatDuration(String(secs));
}

const sources = yaml.load(await readFile(SOURCES, 'utf8'));

// Relevance rules. A source's `keywords` must appear as whole words in the
// title (or, for podcasts, the episode description). The global `exclude`
// list in sources.yml drops matching titles from every source.
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const wordRe = (words) => new RegExp(`\\b(${arr(words).map(esc).join('|')})\\b`, 'i');
const excludeRe = sources.exclude?.length ? new RegExp(arr(sources.exclude).join('|'), 'i') : null;
// A bare "Bulls" headline that names an NBA team is about the Chicago Bulls.
const nbaRe = sources.nba_teams?.length ? new RegExp(`\\b(${arr(sources.nba_teams).map(esc).join('|')})\\b`) : null;
const otherBulls = (title) => nbaRe && /\bBulls\b/i.test(title) && !/\b(USF|South Florida)\b/i.test(title) && nbaRe.test(title);
const relevant = (src, title, extra = '', minWords = 3) => {
  if (!title || title.trim().split(/\s+/).length < minWords) return false;
  if (excludeRe?.test(title)) return false;
  if (otherBulls(title)) return false;
  if (src.keywords && !wordRe(src.keywords).test(`${title} ${extra}`)) return false;
  return true;
};
// Portal & Recruiting reel. Keep a headline only when it names USF (or the
// Bulls) and uses a portal or recruiting word, and never another sport or the
// Buffalo or Chicago Bulls.
const usfRe = /\b(USF|South Florida|Bulls)\b/i;
const portalRe = sources.portal_words?.length ? wordRe(sources.portal_words) : /\b(transfer portal|portal|transfer)\b/i;
const recruitRe = sources.recruiting_words?.length ? wordRe(sources.recruiting_words) : /\b(recruit\w*|commit\w*|signs?|signing)\b/i;
const blockedRe = sources.blocked_publishers?.length ? new RegExp(arr(sources.blocked_publishers).join('|'), 'i') : null;
const blocked = (publisher) => !!(publisher && blockedRe?.test(publisher));
// Broad searches list USF's own site under several names; show them as USF News.
const cleanPublisher = (p) => (p && /^(the )?University of South Florida$/i.test(p.trim()) ? 'USF News' : p?.trim().replace(/\s*-+$/, '') || null);
const portalOut = sources.portal_exclude?.length ? wordRe(sources.portal_exclude) : null;
// "South Florida" beside a Miami-area name means the region, not the Bulls.
const regionOnly = (title) => /\b(Miami|Fort Lauderdale|Broward|Palm Beach|Dade)\b/i.test(title) && !/\b(USF|Bulls)\b/i.test(title);
// Former USF coach Alex Golesh now leads Auburn. Headlines naming him are usually about
// Auburn alone, so keep them only when a player moves between the two schools.
const SCHOOL = '(USF|South Florida|Bulls|Auburn|Golesh)';
const POSITION = '(transfers?|portal|players?|starters?|QB|RB|WR|TE|OL|OT|DL|LB|CB|DB|edge|quarterback|receiver|running back|tight end|lineman|tackle|guard|linebacker|cornerback|safety|kicker|punter)';
const moveRes = [
  `\\b(commits?|committed|signs?|signed|transfers?|transferring|head(s|ed|ing)|mov(es|ing)|leav(es|ing)|flips?|flipped)\\b.{0,30}\\b(to|from|with|for)\\b.{0,25}\\b${SCHOOL}\\b`,
  `\\b(join(s|ing)?|follow(s|ing)?|reunit(es?|ing)|picks|chooses|leav(es|ing))\\b.{0,40}\\b${SCHOOL}\\b`,
  `\\b(lands?|adds?|gets|signs)\\b.{0,40}\\b${SCHOOL}\\b.{0,40}\\b${POSITION}\\b`,
  `\\benter(s|ing)?\\b.{0,25}\\bportal\\b`,
].map((p) => new RegExp(p, 'i'));
const auburnMove = (title) =>
  /\b(USF|South Florida|Bulls)\b/i.test(title) &&
  /\b(Auburn|Golesh)\b/i.test(title) &&
  !/\b(coach|coaches|coordinator|assistant|staff|analyst|director|schedule|deal|contract|extension|recruit)\b/i.test(title) &&
  moveRes.some((re) => re.test(title));
const portalTopic = (src, title) => {
  if (!title || title.trim().split(/\s+/).length < 4) return null;
  if (excludeRe?.test(title) || otherBulls(title) || portalOut?.test(title)) return null;
  if (!usfRe.test(title) || regionOnly(title)) return null;
  const move = auburnMove(title);
  if (/\bGolesh\b/i.test(title) && !move) return null;
  const p = /\b(transfer portal|portal)\b/i.test(title) || (portalRe.test(title) && !recruitRe.test(title));
  if (p) return 'Transfer portal';
  if (recruitRe.test(title)) return 'Recruiting';
  if (portalRe.test(title) || move) return 'Transfer portal';
  return null;
};

const fresh = (date) => Date.now() - new Date(date).getTime() < MAX_AGE_DAYS * 864e5;

const podcasts = [];
const news = [];
const portal = [];
const report = [];
const failed = { podcasts: [], news: [], portal: [] };

for (const src of sources.podcasts ?? []) {
  try {
    let items, artwork;
    if (src.iheart_id) {
      items = await fetchIheart(src);
    } else {
      const r = await resolvePodcastFeed(src);
      artwork = r.artwork;
      items = parseFeed(await get(r.feed));
    }
    items = items.filter((it) => relevant(src, it.title, it.description, 1)).slice(0, PER_SOURCE);
    for (const it of items) {
      podcasts.push({
        show: src.name,
        title: it.title,
        link: it.link || src.link,
        audio: it.audio,
        duration: formatDuration(it.duration),
        date: it.date,
        image: it.podcastImage || artwork || null,
      });
    }
    report.push(`ok   podcast  ${src.name} (${items.length})`);
  } catch (err) {
    report.push(`FAIL podcast  ${src.name}: ${err.message}`);
    failed.podcasts.push(src.name);
  }
}

for (const src of sources.news ?? []) {
  try {
    let items = parseFeed(await get(src.feed)).map((it) => {
      // Google News titles end with " - Publisher"; drop it (and keep it when the
      // source is a broad search that sets use_publisher).
      const m = it.title.match(/\s+-\s+([^-]{2,60})$/);
      return { ...it, title: m ? it.title.slice(0, m.index) : it.title, publisher: cleanPublisher(it.source || (m ? m[1] : null)) };
    });
    if (src.use_publisher) items = items.filter((it) => !blocked(it.publisher));
    items = items.filter((it) => relevant(src, it.title) && fresh(it.date)).slice(0, PER_SOURCE);
    for (const it of items) {
      const title = it.title;
      news.push({ source: (src.use_publisher && it.publisher) || src.name, via: src.name, section: sectionOf(src, title), title, link: it.link, date: it.date, image: it.image && !it.image.includes('news.google') ? it.image : null });
    }
    report.push(`ok   news     ${src.name} (${items.length})`);
  } catch (err) {
    report.push(`FAIL news     ${src.name}: ${err.message}`);
    failed.news.push(src.name);
  }
}

for (const src of sources.portal ?? []) {
  try {
    const items = parseFeed(await get(src.feed))
      .map((it) => {
        // Google News titles end with " - Publisher"; keep the publisher as the source.
        const m = it.title.match(/\s+-\s+([^-]{2,60})$/);
        const title = (m ? it.title.slice(0, m.index) : it.title).replace(/\s+-\s+[^-]{2,40}\s+-?$/, '').trim();
        return { ...it, title, publisher: cleanPublisher(it.source || (m ? m[1] : src.name)) };
      })
      .map((it) => ({ ...it, topic: portalTopic(src, it.title) }))
      .filter((it) => it.topic && !blocked(it.publisher) && fresh(it.date))
      .slice(0, PER_SOURCE);
    for (const it of items) {
      portal.push({ source: it.publisher, feed: src.name, topic: it.topic, title: it.title, link: it.link, date: it.date });
    }
    report.push(`ok   portal   ${src.name} (${items.length})`);
  } catch (err) {
    report.push(`FAIL portal   ${src.name}: ${err.message}`);
    failed.portal.push(src.name);
  }
}

const byDate = (a, b) => (a.date < b.date ? 1 : -1);
const dedupe = (list, key) => {
  const seen = new Set();
  return list.filter((x) => {
    const k = key(x).toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
};

const next = {
  podcasts: dedupe(podcasts.sort(byDate), (x) => x.title + x.show).slice(0, MAX_PODCASTS),
  news: dedupe(news.sort(byDate), (x) => x.title).slice(0, MAX_NEWS),
  portal: dedupe(portal.sort(byDate), (x) => x.title).slice(0, MAX_PORTAL),
};

console.log(report.join('\n'));

let prev = null;
try {
  prev = JSON.parse(await readFile(OUT, 'utf8'));
} catch {}

// Keep the previous list for any source that failed this run, so one broken
// feed never empties the page.
if (prev) {
  for (const kind of ['podcasts', 'news', 'portal']) {
    for (const name of failed[kind]) {
      const src = (sources[kind] ?? []).find((x) => x.name === name) ?? {};
      const keep = (prev[kind] ?? []).filter((x) =>
        kind === 'portal'
          ? x.feed === name && portalTopic(src, x.title)
          : (x.via ?? x.show ?? x.source) === name && relevant(src, x.title, '', kind === 'podcasts' ? 1 : 3),
      );
      next[kind].push(...keep);
    }
    next[kind] = dedupe(next[kind].sort(byDate), (x) => x.title + (x.show ?? ''));
  }
}

const same = prev && ['podcasts', 'news', 'portal'].every((k) => JSON.stringify(prev[k] ?? []) === JSON.stringify(next[k]));
if (same) {
  console.log('No new episodes or headlines. feeds.json unchanged.');
} else if (next.podcasts.length + next.news.length + next.portal.length === 0) {
  console.log('Every feed failed. Leaving feeds.json alone.');
} else {
  await writeFile(OUT, JSON.stringify({ updatedAt: new Date().toISOString(), ...next }, null, 2) + '\n');
  console.log(`feeds.json updated: ${next.podcasts.length} episodes, ${next.news.length} headlines, ${next.portal.length} portal and recruiting stories.`);
}
