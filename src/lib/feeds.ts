import data from '../data/feeds.json';
import * as yaml from 'js-yaml';
import sourcesRaw from '../data/sources.yml?raw';
import { SPORTS_RE } from './sections.mjs';

type Dir = { kind: string; name: string; note: string; url: string };
export const sources = yaml.load(sourcesRaw) as {
  podcasts: any[];
  news: any[];
  portal?: any[];
  youtube?: { name: string; note: string; link: string }[];
  directory: Dir[];
};

export type Episode = (typeof data.podcasts)[number];
export type Section = 'Sports' | 'Academics';
export type Headline = { source: string; section: Section; title: string; link: string; date: string; image?: string | null };
export type PortalStory = { source: string; topic: 'Transfer portal' | 'Recruiting'; title: string; link: string; date: string };

export const feeds = data as any;
export const podcasts: Episode[] = data.podcasts ?? [];

// Older feeds.json files have no section field: file those headlines the same
// way the fetch script does, from their source or their own words.
const sectionFor = (n: any): Section =>
  n.section ?? sources.news.find((s) => s.name === (n.via ?? n.source))?.section ?? (SPORTS_RE.test(n.title) ? 'Sports' : 'Academics');

export const news: Headline[] = ((data as any).news ?? []).map((n: any) => ({ ...n, section: sectionFor(n) }));
export const sportsNews = news.filter((n) => n.section === 'Sports');
export const academicNews = news.filter((n) => n.section === 'Academics');
export const portal: PortalStory[] = (data as any).portal ?? [];
