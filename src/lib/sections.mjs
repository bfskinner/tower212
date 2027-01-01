// Shared by scripts/fetch-feeds.mjs and src/lib/feeds.ts.
// A headline with any of these words goes in The Wire's Sports section; the
// rest (campus, research, students, faculty) go in Academics. A source in
// sources.yml with `section: Sports` files everything it sends under Sports;
// `section: Academics` is the default and still lets clear sports stories through to Sports.
export const SPORTS_RE =
  /\b(football|basketball|baseball|softball|soccer|volleyball|tennis|golf|track and field|swimming|athletics|athletic director|ESPN|SportsCenter|coach\w*|coordinator|quarterback|QB|receiver|running back|linebacker|FCS|SEC|AAC|American Conference|Hartline|RayJay|stadium|game|season|wins?|beats?|falls?|loss|rally|preview|takeaways|recruit\w*|commit\w*|transfer portal|kickoff|bowl|tournament|NCAA|playoffs?|scores?|roster)\b/i;

export const sectionOf = (src, title) => (src?.section === 'Sports' || SPORTS_RE.test(title) ? 'Sports' : 'Academics');
