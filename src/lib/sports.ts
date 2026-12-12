// Every sport on one footing: football (ESPN, schedule.json) plus the sports in
// sports.yml (GoUSFBulls.com, sports.json). Pages use this to pick the sport that
// is in season right now and to list results across all of them.
import sportsData from '../data/sports.json';
import { games as footballGames, schedule as football, record as footballRecord } from './schedule';

export interface SportGame {
  id: string;
  date: string;
  timeTBD: boolean;
  home: boolean;
  neutral: boolean;
  opponent: string;
  venue: string;
  city: string;
  tournament?: string;
  tv?: string;
  conference?: boolean;
  state: 'pre' | 'in' | 'post' | 'past' | string;
  result: string | null;
  usScore: number | null;
  themScore: number | null;
  note?: string;
}

export interface Sport {
  key: string;
  name: string;
  scored: boolean;
  season: string;
  record: string;
  link: string;
  games: SportGame[];
  updatedAt?: string | null;
}

const now = Date.now();
const HOUR = 3600e3;

const footballSport: Sport = {
  key: 'football',
  name: 'Football',
  scored: true,
  season: String(football.season),
  record: footballRecord(),
  link: 'https://gousfbulls.com/sports/football/schedule',
  updatedAt: football.updatedAt,
  games: footballGames.map((g) => ({ ...g, city: g.city, tournament: '', note: '' })),
};

const others: Sport[] = ((sportsData as any).sports ?? []).map((s: Sport) => ({ ...s, updatedAt: (sportsData as any).updatedAt }));

export const hasScore = (g: SportGame) => g.state === 'post' && g.usScore != null;
export const lastFinalOf = (s: Sport) => [...s.games].reverse().find((g) => hasScore(g) || (g.state === 'post' && !s.scored));
export const liveOf = (s: Sport) => s.games.find((g) => g.state === 'in');
export const upcomingOf = (s: Sport) => s.games.filter((g) => g.state === 'pre' && new Date(g.date).getTime() > now - 6 * HOUR);
export const nextOf = (s: Sport) => liveOf(s) ?? upcomingOf(s)[0];

// How close a sport is to "right now": hours to its nearest result or game.
// A sport with nothing within the window is out of season.
const WINDOW = 21 * 24 * HOUR;
export function activity(s: Sport) {
  if (liveOf(s)) return 0;
  const last = lastFinalOf(s);
  const next = nextOf(s);
  const a = last ? now - new Date(last.date).getTime() : Infinity;
  const b = next ? new Date(next.date).getTime() - now : Infinity;
  return Math.min(a, b);
}
export const inSeason = (s: Sport) => activity(s) < WINDOW;

// All sports, the busiest first. Out-of-season sports keep their sports.yml order at the end.
export const allSports: Sport[] = [footballSport, ...others]
  .map((s, i) => ({ s, i, a: activity(s) }))
  .sort((x, y) => (inSeason(x.s) === inSeason(y.s) ? (inSeason(x.s) ? x.a - y.a : x.i - y.i) : inSeason(x.s) ? -1 : 1))
  .map((x) => x.s);

// The sport for the homepage Matchday strip: the scored sport with the nearest game.
// Falls back to football when nothing is in season.
export const featured: Sport = allSports.find((s) => s.scored && inSeason(s)) ?? footballSport;

export const vsLabel = (g: SportGame) => (g.home || g.neutral ? `vs ${g.opponent}` : `at ${g.opponent}`);

export const recordOf = (s: Sport) => {
  if (s.record) return s.record;
  const w = s.games.filter((g) => g.result === 'W').length;
  const l = s.games.filter((g) => g.result === 'L').length;
  return w + l ? `${w}-${l}` : '';
};

export const scoreLine = (g: SportGame) =>
  hasScore(g) ? `${g.result} ${g.usScore}-${g.themScore}${g.note ? ` (${g.note})` : ''}` : g.note || 'Final';

// Results and games across every sport, for the "Latest results" and "Coming up" lists.
type Tagged = SportGame & { sport: Sport };
const tagged: Tagged[] = allSports.flatMap((s) => s.games.map((g) => ({ ...g, sport: s })));
export const recentResults = (n = 6, days = 14): Tagged[] =>
  tagged
    .filter((g) => (hasScore(g) || (g.state === 'post' && g.note)) && now - new Date(g.date).getTime() < days * 24 * HOUR)
    .sort((a, b) => (a.date > b.date ? -1 : 1))
    .slice(0, n);
export const comingUp = (n = 6): Tagged[] =>
  tagged
    .filter((g) => g.state === 'in' || (g.state === 'pre' && new Date(g.date).getTime() > now - 6 * HOUR))
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .slice(0, n);

export const lastUpdated = () =>
  [football.updatedAt, (sportsData as any).updatedAt].filter(Boolean).sort().at(-1) as string | undefined;
