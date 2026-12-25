export const PREDICTION_BUCKETS = [
  { id: '0-5', label: '0–5', hint: 'Cautious over', accent: 'slate' },
  { id: '6-10', label: '6–10', hint: 'Momentum', accent: 'blue' },
  { id: '11+', label: '11+', hint: 'Boundary burst', accent: 'lime' },
];

export const NAV_ITEMS = [
  { to: '/', label: 'Home', key: 'home' },
  { to: '/live', label: 'Live Matches', key: 'live' },
  { to: '/predictions', label: 'Predictions', key: 'predictions' },
  { to: '/leaderboard', label: 'Leaderboard', key: 'leaderboard' },
  { to: '/assistant', label: 'AI Assistant', key: 'assistant' },
  { to: '/profile', label: 'Profile', key: 'profile' },
];

export const SUGGESTED_QUESTIONS = [
  'Who is the top scorer?',
  'How many wickets have fallen?',
  'What is the current run rate?',
  'How many runs were scored in the last over?',
  'Who has taken the most wickets?',
];

export const BALL_STYLES = {
  dot: 'border-ink-700 bg-ink-800 text-muted',
  run: 'border-sky-500/40 bg-sky-500/15 text-sky-300',
  four: 'border-success/50 bg-success/15 text-success',
  six: 'border-violetGlow/50 bg-violetGlow/15 text-violetGlow-soft',
  wicket: 'border-danger/50 bg-danger/15 text-danger',
};

export const ROLES = { FAN: 'fan', ADMIN: 'admin' };
export const DEMO_MATCH_ID = 'demo';
