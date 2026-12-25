/** Small pure formatting helpers shared across the UI. */

export function cn(...parts) {
  return parts.filter(Boolean).join(' ');
}

export function formatOvers(legalBalls = 0) {
  return `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`;
}

export function formatClock(timestamp) {
  if (!timestamp) return '--:--';
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return '--:--';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function initials(name = '') {
  return name
    .split(/[\s.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

const GRADIENTS = [
  'from-lime/80 to-emerald-500/70',
  'from-violetGlow/80 to-indigo-500/70',
  'from-sky-400/80 to-blue-600/70',
  'from-amber-400/80 to-orange-600/70',
  'from-rose-400/80 to-pink-600/70',
];

export function avatarGradient(seed = '') {
  const sum = [...String(seed)].reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return GRADIENTS[sum % GRADIENTS.length];
}

export function requiredRunRate(target, score, legalBalls = 0) {
  const ballsLeft = 120 - legalBalls;
  if (!target || ballsLeft <= 0) return null;
  return (target - score) * 6 / ballsLeft;
}

export function ballTone(ball) {
  if (ball?.isWicket) return 'wicket';
  if ((ball?.totalRuns ?? ball?.runs ?? 0) >= 6) return 'six';
  if ((ball?.totalRuns ?? ball?.runs ?? 0) === 4) return 'four';
  if ((ball?.totalRuns ?? ball?.runs ?? 0) > 0) return 'run';
  return 'dot';
}

export function ballLabel(ball) {
  if (ball?.isWicket) return 'W';
  if (ball?.extraType === 'wide') return 'WD';
  if (ball?.extraType === 'no-ball') return 'NB';
  const value = ball?.totalRuns ?? ball?.runs ?? 0;
  return value === 0 ? '•' : String(value);
}

export function resultOf(ball) {
  if (ball?.isWicket) return 'Wicket';
  if (ball?.extraType === 'wide') return 'Wide';
  if (ball?.extraType === 'no-ball') return 'No ball';
  const runs = ball?.totalRuns ?? ball?.runs ?? 0;
  if (runs === 0) return 'Dot ball';
  if (runs === 4) return 'FOUR';
  if (runs === 6) return 'SIX';
  return `${runs} run${runs === 1 ? '' : 's'}`;
}
