import { Medal, TrendingUp } from 'lucide-react';

export default function MyRankCard({ myRank }) {
  if (!myRank) {
    return (
      <div className="rounded-xl border border-dashed border-white/10 px-4 py-3 text-xs text-muted">
        Your rank appears after your first scored prediction.
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 rounded-xl border border-violetGlow/25 bg-violetGlow/[0.07] px-4 py-3">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-violetGlow/15 text-violetGlow-soft">
        <Medal className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="flex-1">
        <p className="eyebrow text-violetGlow-soft">Your position</p>
        <p className="mt-1 font-display text-lg font-bold text-body">#{myRank.rank}</p>
      </div>
      <div className="text-right">
        <p className="font-mono text-lg font-bold text-lime">{myRank.points}</p>
        <p className="flex items-center gap-1 text-[10px] text-muted">
          <TrendingUp className="h-3 w-3" aria-hidden="true" />
          {myRank.correct} correct
        </p>
      </div>
    </div>
  );
}
