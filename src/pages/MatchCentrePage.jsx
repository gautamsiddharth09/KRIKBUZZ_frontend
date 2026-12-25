import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, SlidersHorizontal } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks.js';
import { fetchMatch, simulateMatch } from '../store/slices/matchSlice.js';
import { fetchCommentary } from '../store/slices/aiSlice.js';
import { hydrateScoreboard } from '../store/slices/scoreboardSlice.js';
import { toastAdded } from '../store/slices/uiSlice.js';
import { matchService } from '../services/matchService.js';
import { selectIsAdmin, selectSelectedMatch } from '../store/selectors.js';
import TeamBadge from '../components/match/TeamBadge.jsx';
import MatchStatus, { MatchScoreLine } from '../components/match/MatchStatus.jsx';
import LiveIndicator from '../components/match/LiveIndicator.jsx';
import Scoreboard from '../components/scoreboard/Scoreboard.jsx';
import CommentaryTimeline from '../components/commentary/CommentaryTimeline.jsx';
import PredictionCard from '../components/predictions/PredictionCard.jsx';
import ChatPanel from '../components/chat/ChatPanel.jsx';
import LeaderboardPanel from '../components/leaderboard/LeaderboardPanel.jsx';
import AiChatPanel from '../components/ai/AiChatPanel.jsx';
import Button from '../components/common/Button.jsx';
import { Card } from '../components/common/Card.jsx';
import { ScoreboardSkeleton } from '../components/common/Skeleton.jsx';
import ErrorState from '../components/common/ErrorState.jsx';

export default function MatchCentrePage() {
  const { id } = useParams();
  const matchId = id || 'demo';
  const dispatch = useAppDispatch();
  const match = useAppSelector(selectSelectedMatch);
  const matchStatus = useAppSelector((state) => state.match.status);
  const error = useAppSelector((state) => state.match.error);
  const isAdmin = useAppSelector(selectIsAdmin);
  const simulation = useAppSelector((state) => state.match.simulation);
  const board = useAppSelector((state) => state.scoreboard.byMatch[matchId]);
  const [tab, setTab] = useState('overview');

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      dispatch(fetchMatch(matchId)),
      dispatch(fetchCommentary(matchId)),
      matchService.balls(matchId, 0),
    ]).then(([matchResult, , balls]) => {
      if (cancelled || !fetchMatch.fulfilled.match(matchResult)) return;
      // Hydrate from the authoritative match snapshot and persisted balls so the
      // score is correct before the next live delivery arrives.
      dispatch(hydrateScoreboard({ matchId, match: matchResult.payload, balls }));
    }).catch(() => {
      // fetchMatch/fetchCommentary already expose their own error state.
    });
    return () => { cancelled = true; };
  }, [dispatch, matchId]);

  const simulate = async (action) => {
    const result = await dispatch(simulateMatch({ id: matchId, action }));
    if (simulateMatch.fulfilled.match(result)) {
      dispatch(toastAdded({ type: 'success', message: `Simulator: ${action} completed` }));
    } else {
      dispatch(toastAdded({ type: 'error', message: result.payload || 'Simulator action failed' }));
    }
  };

  const current = match?.matchId === matchId ? match : null;

  if (matchStatus === 'loading' && !current) return <ScoreboardSkeleton />;
  if (matchStatus === 'failed' && !current) {
    return <Card><ErrorState message={error} onRetry={() => dispatch(fetchMatch(matchId))} /></Card>;
  }
  if (!current) {
    return <Card><ErrorState message="This match could not be loaded." onRetry={() => dispatch(fetchMatch(matchId))} /></Card>;
  }

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'commentary', label: 'Commentary' },
    { id: 'prediction', label: 'Predict' },
    { id: 'chat', label: 'Fan chat' },
    { id: 'ai', label: 'Ask AI' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/live" className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-lime">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          All matches
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          {current.status === 'live' && <LiveIndicator />}
          <MatchStatus match={current} scoreboard={board} />
          {isAdmin && (
            <div className="flex items-center gap-1 rounded-xl border border-warning/30 bg-warning/[0.06] p-1">
              <SlidersHorizontal className="ml-1.5 h-3.5 w-3.5 text-warning" aria-hidden="true" />
              {['start', 'tick', 'stop'].map((action) => (
                <Button
                  key={action}
                  variant="ghost"
                  size="sm"
                  className="h-10 px-3 text-xs uppercase sm:h-8 sm:px-2 sm:text-[10px]"
                  loading={simulation.status === 'loading'}
                  onClick={() => simulate(action)}
                >
                  {action}
                </Button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Team header */}
      <section className="surface relative overflow-hidden p-4 sm:p-6">
        <div className="stadium-grid pointer-events-none absolute inset-0" />
        <div className="relative flex flex-wrap items-center justify-center gap-3 sm:justify-between sm:gap-6">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <TeamBadge team={current.teams.a} size="lg" />
            <div className="min-w-0">
              <p className="truncate font-display text-base font-bold text-body sm:text-xl">{current.teams.a.name}</p>
              <p className="text-xs text-muted">{current.battingTeam === 'a' ? 'Batting' : 'Bowling'}</p>
            </div>
          </div>
          <div className="rounded-full border border-white/[0.08] bg-ink-900/80 px-3 py-1 font-display text-xs font-bold uppercase tracking-[0.25em] text-muted sm:px-4 sm:py-2">
            vs
          </div>
          <div className="flex min-w-0 flex-row-reverse items-center gap-2.5 text-right sm:gap-3">
            <TeamBadge team={current.teams.b} size="lg" />
            <div className="min-w-0">
              <p className="truncate font-display text-base font-bold text-body sm:text-xl">{current.teams.b.name}</p>
              <p className="text-xs text-muted">{current.battingTeam === 'b' ? 'Batting' : 'Bowling'}</p>
            </div>
          </div>
        </div>
        {/* Keep the live score in view on every mobile tab. */}
        {current.status === 'live' && (
          <div className="relative mt-3 flex justify-center border-t border-white/[0.06] pt-3 lg:hidden">
            <MatchScoreLine match={current} scoreboard={board} compact />
          </div>
        )}
      </section>

      {/* Mobile tab strip keeps the scoreboard visible without heavy scrolling */}
      <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory touch-pan-x gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 lg:hidden" role="tablist" aria-label="Match sections">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`min-h-10 shrink-0 snap-start rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
              tab === item.id ? 'border-lime/40 bg-lime/10 text-lime' : 'border-white/[0.07] text-muted'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(300px,1fr)]">
        <div className={`space-y-5 ${tab !== 'overview' ? 'hidden lg:block' : ''}`}>
          <Scoreboard match={current} />
          <div className={tab === 'commentary' ? 'block' : 'hidden lg:block'}>
            <CommentaryTimeline matchId={matchId} />
          </div>
          <div className="lg:hidden">
            <LeaderboardPanel matchId={matchId} compact />
          </div>
        </div>

        <aside className="space-y-5">
          <div className={tab === 'prediction' ? 'block' : 'hidden lg:block'}>
            <PredictionCard matchId={matchId} />
          </div>
          <div className={tab === 'chat' ? 'block' : 'hidden lg:block'}>
            <ChatPanel matchId={matchId} />
          </div>
          <div className={tab === 'ai' ? 'block' : 'hidden lg:block'}>
            <AiChatPanel matchId={matchId} compact />
          </div>
          <div className="hidden lg:block">
            <LeaderboardPanel matchId={matchId} compact />
          </div>
        </aside>
      </div>
    </div>
  );
}
