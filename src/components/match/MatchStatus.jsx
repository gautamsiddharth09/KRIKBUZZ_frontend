import Badge from '../common/Badge.jsx';
import { formatOvers } from '../../utils/format.js';

export default function MatchStatus({ match, scoreboard }) {
  const status = match?.status || 'upcoming';

  if (status === 'live') {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="live" dot>Live</Badge>
        <Badge tone="neutral">Innings {scoreboard?.innings || 1}</Badge>
        {scoreboard?.target && <Badge tone="warning">Target {scoreboard.target}</Badge>}
      </div>
    );
  }
  if (status === 'completed') return <Badge tone="neutral">Completed</Badge>;
  return <Badge tone="lime">Upcoming</Badge>;
}

export function MatchScoreLine({ match, scoreboard, compact = false }) {
  const runs = scoreboard?.runs ?? match?.score ?? 0;
  const wickets = scoreboard?.wickets ?? match?.wickets ?? 0;
  const balls = scoreboard?.legalBalls ?? match?.legalBalls ?? 0;

  return (
    <span className={compact ? 'font-mono text-sm text-body' : 'font-mono text-2xl text-body sm:text-3xl'}>
      {runs}<span className="text-muted">/{wickets}</span>
      <span className="mx-2 text-white/20">·</span>
      <span className="text-muted">{formatOvers(balls)} ov</span>
    </span>
  );
}
