import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, BarChart3, Bot, MessageCircle, Radio, Sparkles, Trophy, Zap,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks.js';
import { fetchMatches } from '../store/slices/matchSlice.js';
import { fetchChat } from '../store/slices/chatSlice.js';
import { fetchCommentary } from '../store/slices/aiSlice.js';
import { hydrateScoreboard } from '../store/slices/scoreboardSlice.js';
import { matchService } from '../services/matchService.js';
import { selectMatches, selectChat, selectConnection } from '../store/selectors.js';
import MatchCard from '../components/match/MatchCard.jsx';
import LiveIndicator from '../components/match/LiveIndicator.jsx';
import Scoreboard from '../components/scoreboard/Scoreboard.jsx';
import PredictionCard from '../components/predictions/PredictionCard.jsx';
import LeaderboardPanel from '../components/leaderboard/LeaderboardPanel.jsx';
import AiInsightCard from '../components/ai/AiInsightCard.jsx';
import { Card, CardHeader } from '../components/common/Card.jsx';
import { ListSkeleton } from '../components/common/Skeleton.jsx';
import Button from '../components/common/Button.jsx';
import Avatar from '../components/common/Avatar.jsx';
import heroImage from '../assets/hero-cricket.png';

export default function HomePage() {
  const dispatch = useAppDispatch();
  const matches = useAppSelector(selectMatches);
  const status = useAppSelector((state) => state.match.status);
  const chat = useAppSelector(selectChat);
  const connection = useAppSelector(selectConnection);

  useEffect(() => {
    dispatch(fetchMatches());
    dispatch(fetchChat('demo'));
    dispatch(fetchCommentary('demo'));
    // Hydrate the featured demo scoreboard from persisted data so live totals
    // and the prediction lock are accurate before the next socket delivery.
    Promise.all([matchService.get('demo'), matchService.balls('demo', 0)])
      .then(([match, balls]) => dispatch(hydrateScoreboard({ matchId: 'demo', match, balls })))
      .catch(() => {});
  }, [dispatch]);

  const live = matches.find((match) => match.status === 'live');
  const upcoming = matches.filter((match) => match.status === 'upcoming').slice(0, 2);
  const recent = matches.filter((match) => match.status === 'completed').slice(0, 2);
  const trending = chat.messages.slice(-3).reverse();

  return (
    <div className="space-y-8 sm:space-y-12">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-ink-900 shadow-card sm:flex sm:min-h-[600px] sm:items-center sm:px-10 sm:py-16">
        {/* Mobile: full uncropped banner above the copy. Desktop: full-bleed backdrop. */}
        <div className="relative sm:absolute sm:inset-0">
          <img
            src={heroImage}
            alt="KRIKBUZZ LIVE cricket stadium under night floodlights"
            fetchPriority="high"
            className="block h-auto w-full brightness-[1.08] contrast-[1.05] saturate-[1.1] sm:pointer-events-none sm:h-full sm:w-full sm:object-cover sm:object-[72%_center]"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-ink-900/95 via-ink-900/40 to-transparent sm:hidden" />
        </div>
        {/* Desktop scrims: lighter so the stadium stays vivid while copy stays readable. */}
        <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-ink-950/95 via-ink-950/65 to-transparent sm:block" />
        <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-t from-ink-950/55 via-transparent to-transparent sm:block" />
        <div className="stadium-grid pointer-events-none absolute inset-0 hidden opacity-50 sm:block" />
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-lime/[0.08] blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-violetGlow/[0.08] blur-3xl" />

        <div className="relative w-full px-5 py-7 sm:max-w-xl sm:px-0 sm:py-0">
        
          <h1 className="mt-4 whitespace-nowrap font-display text-[1.45rem] font-extrabold leading-tight tracking-tight [text-shadow:0_2px_24px_rgba(8,11,16,0.65)] min-[380px]:text-[1.65rem] sm:mt-6 sm:text-6xl sm:leading-[1.05] lg:text-7xl">
  Cricket, in <span className="text-gradient-lime">real time.</span>
</h1>
      
          <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap">
            <Link to={live ? `/match/${live.matchId}` : '/live'} className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto">
                <Radio className="h-4 w-4" aria-hidden="true" />
                Watch live match
              </Button>
            </Link>
            <Link to="/predictions" className="w-full sm:w-auto">
              <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                <BarChart3 className="h-4 w-4" aria-hidden="true" />
                Make a prediction
              </Button>
            </Link>
          </div>

         
        </div>
      </section>

      {/* Featured live match */}
      {status === 'loading' && !matches.length ? (
        <ListSkeleton rows={3} />
      ) : live ? (
        <section aria-labelledby="featured-heading">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Match centre</p>
              <h2 id="featured-heading" className="section-title mt-1">Featured live match</h2>
            </div>
            <Link to={`/match/${live.matchId}`} className="flex items-center gap-1 text-xs font-semibold text-lime hover:underline">
              Full match centre <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
            <Scoreboard match={live} />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <MatchCard match={live} featured scoreboard={undefined} />
              <AiInsightCard matchId={live.matchId} />
            </div>
          </div>
        </section>
      ) : null}

      {/* Prediction + leaderboard preview */}
      <section className="grid gap-4 lg:grid-cols-2">
        <PredictionCard matchId="demo" />
        <LeaderboardPanel matchId="demo" compact />
      </section>

      {/* Match listings */}
      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Upcoming matches" subtitle="Get ready for the next ball" icon={Radio} />
          <div className="space-y-3">
            {upcoming.length ? upcoming.map((match) => <MatchCard key={match.matchId} match={match} />) : (
              <p className="text-sm text-muted">No upcoming fixtures listed right now.</p>
            )}
          </div>
        </Card>
        <Card>
          <CardHeader title="Recent results" subtitle="The latest finished fixtures" icon={Trophy} />
          <div className="space-y-3">
            {recent.length ? recent.map((match) => <MatchCard key={match.matchId} match={match} />) : (
              <p className="text-sm text-muted">Results will appear here after a match finishes.</p>
            )}
          </div>
        </Card>
      </section>

      {/* Trending discussions */}
      <section>
        <Card>
          <CardHeader
            title="Trending cricket discussions"
            subtitle={`Live from the fan chat${connection === 'connected' ? '' : ' (reconnecting)'}`}
            icon={MessageCircle}
            action={<Link to="/match/demo" className="text-xs font-semibold text-lime hover:underline">Join chat →</Link>}
          />
          {trending.length ? (
            <div className="grid gap-3 sm:grid-cols-3">
              {trending.map((message) => (
                <div key={message.id} className="rounded-xl border border-white/[0.05] bg-white/[0.02] p-4">
                  <div className="flex items-center gap-2">
                    <Avatar name={message.authorName} seed={message.avatar || message.authorName} size="sm" />
                    <span className="truncate text-xs font-semibold text-body">{message.authorName}</span>
                  </div>
                  <p className="mt-3 line-clamp-3 text-sm text-muted">“{message.text}”</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-start gap-2 rounded-xl border border-dashed border-white/[0.08] px-4 py-6">
              <Sparkles className="h-5 w-5 text-violetGlow" aria-hidden="true" />
              <p className="text-sm text-muted">Fan discussion is quiet. Open the match centre to start the conversation.</p>
            </div>
          )}
        </Card>
      </section>
    </div>
  );
}
