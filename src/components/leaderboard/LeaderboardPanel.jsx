import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks.js';
import { fetchLeaderboard } from '../../store/slices/leaderboardSlice.js';
import { selectLeaderboard } from '../../store/selectors.js';
import { Card, CardHeader } from '../common/Card.jsx';
import { ListSkeleton } from '../common/Skeleton.jsx';
import ErrorState from '../common/ErrorState.jsx';
import { Trophy } from 'lucide-react';
import Podium from './Podium.jsx';
import LeaderboardTable from './LeaderboardTable.jsx';
import MyRankCard from './MyRankCard.jsx';

export default function LeaderboardPanel({ matchId = 'demo', compact = false }) {
  const dispatch = useAppDispatch();
  const board = useAppSelector(selectLeaderboard);

  useEffect(() => {
    dispatch(fetchLeaderboard(matchId));
  }, [dispatch, matchId]);

  return (
    <Card>
      <CardHeader
        title={compact ? 'Prediction leaders' : 'Leaderboard'}
        subtitle={compact ? 'Top fans this match' : 'Points from every scored prediction'}
        icon={Trophy}
      />

      {board.status === 'loading' && !board.entries.length ? (
        <ListSkeleton rows={4} />
      ) : board.status === 'failed' && !board.entries.length ? (
        <ErrorState message={board.error} onRetry={() => dispatch(fetchLeaderboard(matchId))} />
      ) : (
        <>
          {board.entries.length > 0 && <Podium entries={board.entries} />}
          <div className="mt-6"><MyRankCard myRank={board.myRank} /></div>
          <div className="mt-4">
            <LeaderboardTable entries={board.entries} myRank={board.myRank} limit={compact ? 5 : 12} />
          </div>
        </>
      )}
    </Card>
  );
}
