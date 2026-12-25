import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, Trophy } from 'lucide-react';
import TeamBadge from './TeamBadge.jsx';
import LiveIndicator from './LiveIndicator.jsx';
import { MatchScoreLine } from './MatchStatus.jsx';
import { formatOvers } from '../../utils/format.js';
import { cn } from '../../utils/format.js';

export default function MatchCard({ match, featured = false, scoreboard }) {
  const isLive = match.status === 'live';
  const isUpcoming = match.status === 'upcoming';
  const runs = scoreboard?.runs ?? match.score ?? 0;
  const wickets = scoreboard?.wickets ?? match.wickets ?? 0;
  const balls = scoreboard?.legalBalls ?? match.legalBalls ?? 0;

  return (
    <Link
      to={`/match/${match.matchId}`}
      className={cn(
        'group surface relative block overflow-hidden p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-lime/25 sm:p-5',
        featured && 'p-5 sm:p-6',
      )}
      aria-label={`Open ${match.teams.a.name} versus ${match.teams.b.name}`}
    >
      {isLive && <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-lime to-transparent" />}

      <div className="flex items-center justify-between gap-3">
        <span className="eyebrow">
          {isLive ? 'T20 · Match centre' : isUpcoming ? 'T20 · Upcoming' : 'T20 · Result'}
        </span>
        {isLive ? <LiveIndicator /> : <span className="text-[10px] font-semibold uppercase tracking-wider text-muted">{match.status}</span>}
      </div>

      <div className="mt-5 flex items-center gap-3">
        <TeamBadge team={match.teams.a} size={featured ? 'lg' : 'md'} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-sm font-bold text-body sm:text-base">{match.teams.a.name}</p>
          {!isUpcoming && (
            <p className="mt-1 font-mono text-xs text-muted">
              {runs}/{wickets} <span className="opacity-60">({formatOvers(balls)})</span>
            </p>
          )}
        </div>
        <span className="shrink-0 text-[10px] font-bold uppercase tracking-widest text-muted">vs</span>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <TeamBadge team={match.teams.b} size={featured ? 'lg' : 'md'} />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-sm font-bold text-body sm:text-base">{match.teams.b.name}</p>
          {!isUpcoming && <p className="mt-1 font-mono text-xs text-muted">Chasing</p>}
        </div>
        {isLive && <MatchScoreLine match={{ ...match, score: runs, wickets, legalBalls: balls }} compact />}
        {isUpcoming && <CalendarDays className="h-4 w-4 text-muted" aria-hidden="true" />}
        {match.status === 'completed' && <Trophy className="h-4 w-4 text-lime" aria-hidden="true" />}
      </div>

      {featured && isLive && (
        <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-4 text-xs text-muted">
          <span>Click to open the live match centre</span>
          <ArrowUpRight className="h-4 w-4 text-lime transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
        </div>
      )}
    </Link>
  );
}
