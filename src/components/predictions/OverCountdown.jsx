import { LockKeyhole, Timer } from 'lucide-react';
import { cn } from '../../utils/format.js';

export default function OverCountdown({ ballsIntoOver = 0, openOver = 1, locked = false }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
      <div className="flex items-center justify-between text-xs">
        <span className="flex items-center gap-2 font-semibold text-body">
          {locked ? <LockKeyhole className="h-3.5 w-3.5 text-danger" /> : <Timer className="h-3.5 w-3.5 text-lime" />}
          Over {openOver}
        </span>
        <span className={cn('font-mono text-[10px]', locked ? 'text-danger' : 'text-lime')}>
          {locked ? 'LOCKED' : 'OPEN'}
        </span>
      </div>
      <div className="mt-3 flex gap-1.5" aria-label={`${ballsIntoOver} of 6 balls bowled`}>
        {Array.from({ length: 6 }, (_, index) => (
          <span
            key={index}
            className={cn(
              'h-1.5 flex-1 rounded-full transition-colors duration-500',
              index < ballsIntoOver ? 'bg-lime' : 'bg-white/[0.08]',
            )}
          />
        ))}
      </div>
      <p className="mt-2 text-[10px] text-muted">
        {locked ? 'This over is underway — predictions are closed.' : 'Predict before the first ball of this over.'}
      </p>
    </div>
  );
}
