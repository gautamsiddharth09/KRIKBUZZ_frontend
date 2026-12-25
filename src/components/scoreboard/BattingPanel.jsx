import { cn } from '../../utils/format.js';

export default function BattingPanel({ batsmen = [] }) {
  if (!batsmen.length) {
    return <p className="text-xs text-muted">Innings lineup loading…</p>;
  }

  return (
    <div className="space-y-2">
      {batsmen.map((batter) => (
        <div
          key={batter.name}
          className={cn(
            'flex items-center justify-between rounded-xl border px-3 py-2.5 transition-colors',
            batter.striker ? 'border-lime/25 bg-lime/[0.06]' : 'border-white/[0.05] bg-white/[0.02]',
          )}
        >
          <div className="flex min-w-0 items-center gap-2">
            <span className={cn('h-1.5 w-1.5 shrink-0 rounded-full', batter.striker ? 'bg-lime' : 'bg-white/20')} />
            <span className="truncate text-sm font-semibold text-body">{batter.name}</span>
            {batter.striker && <span className="rounded bg-lime/15 px-1.5 py-0.5 text-[9px] font-bold uppercase text-lime">on strike</span>}
          </div>
          <span className="shrink-0 font-mono text-sm text-body">
            {batter.runs ?? 0}<span className="text-muted"> ({batter.balls ?? 0})</span>
          </span>
        </div>
      ))}
    </div>
  );
}
