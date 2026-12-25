import { motion } from 'framer-motion';
import Avatar from '../common/Avatar.jsx';
import EmptyState from '../common/EmptyState.jsx';
import { Trophy } from 'lucide-react';
import { cn } from '../../utils/format.js';

export default function LeaderboardTable({ entries = [], myRank, limit = 12 }) {
  const rows = entries.slice(0, limit);
  if (!rows.length) {
    return <EmptyState icon={Trophy} title="The board is empty" description="Predict an over to be the first on the leaderboard." />;
  }

  return (
    <div className="space-y-1.5">
      {rows.map((entry, index) => {
        const isMe = myRank?.rank === entry.rank;
        return (
          <motion.div
            key={entry.userId}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(index * 0.025, 0.3) }}
            className={cn(
              'flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors',
              isMe ? 'border-lime/30 bg-lime/[0.07]' : 'border-white/[0.05] bg-white/[0.02]',
            )}
          >
            <span className={cn('w-7 shrink-0 text-center font-mono text-xs font-bold', entry.rank <= 3 ? 'text-lime' : 'text-muted')}>
              #{entry.rank}
            </span>
            <Avatar name={entry.name} seed={entry.avatar || entry.name} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-body">
                {entry.name}
                {isMe && <span className="ml-2 rounded bg-lime/15 px-1.5 py-0.5 text-[9px] font-bold uppercase text-lime">you</span>}
              </p>
              <p className="text-[10px] text-muted">{entry.correct} correct / {entry.total} predictions</p>
            </div>
            <span className="font-mono text-sm font-bold text-lime">{entry.points}</span>
          </motion.div>
        );
      })}
    </div>
  );
}
