import { useEffect, useMemo, useState } from 'react';
import { Radio } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks.js';
import { fetchMatches } from '../store/slices/matchSlice.js';
import { selectMatches } from '../store/selectors.js';
import MatchCard from '../components/match/MatchCard.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { ListSkeleton } from '../components/common/Skeleton.jsx';
import { Card } from '../components/common/Card.jsx';
import { cn } from '../utils/format.js';

const FILTERS = [
  { id: 'all', label: 'All matches' },
  { id: 'live', label: 'Live' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'completed', label: 'Results' },
];

export default function LiveMatchesPage() {
  const dispatch = useAppDispatch();
  const matches = useAppSelector(selectMatches);
  const status = useAppSelector((state) => state.match.status);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    dispatch(fetchMatches());
  }, [dispatch]);

  const shown = useMemo(
    () => (filter === 'all' ? matches : matches.filter((match) => match.status === filter)),
    [matches, filter],
  );

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Match centre</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-body sm:text-4xl">
            Every match, <span className="text-gradient-lime">one place.</span>
          </h1>
         
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-danger/30 bg-danger/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-danger">
          <Radio className="h-3.5 w-3.5 animate-live-pulse" aria-hidden="true" />
          {matches.filter((match) => match.status === 'live').length} live
        </span>
      </div>

      <div className="no-scrollbar mt-6 flex flex-wrap gap-2 sm:flex-nowrap sm:snap-x sm:snap-mandatory sm:overflow-x-auto sm:pb-2" role="tablist" aria-label="Filter matches">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={filter === item.id}
            onClick={() => setFilter(item.id)}
            className={cn(
              'min-h-10 shrink-0 snap-start rounded-full border px-4 py-2 text-xs font-semibold transition-colors',
              filter === item.id
                ? 'border-lime/40 bg-lime/10 text-lime'
                : 'border-white/[0.07] bg-white/[0.02] text-muted hover:text-body',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {status === 'loading' && !matches.length ? (
          <ListSkeleton rows={4} />
        ) : shown.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((match) => <MatchCard key={match.matchId} match={match} featured={match.status === 'live'} />)}
          </div>
        ) : (
          <Card>
            <EmptyState title="No matches in this view" description="Try a different filter — the demo match is always live." />
          </Card>
        )}
      </div>
    </div>
  );
}
