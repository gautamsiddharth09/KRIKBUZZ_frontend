export default function BowlingPanel({ bowler, figures = [] }) {
  const current = bowler?.name ? bowler : figures[0];
  if (!current) return <p className="text-xs text-muted">Bowler information unavailable.</p>;

  return (
    <div className="rounded-xl border border-violetGlow/20 bg-violetGlow/[0.05] p-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="eyebrow text-violetGlow-soft">Current bowler</p>
          <p className="mt-1 font-display text-sm font-bold text-body">{current.name}</p>
        </div>
        <p className="font-mono text-sm text-body">
          {current.wickets ?? 0}<span className="text-muted">/</span>{current.runs ?? 0}
        </p>
      </div>
      <p className="mt-2 text-[10px] text-muted">
        {(current.balls ?? 0)} legal balls this spell
      </p>

      {figures.length > 1 && (
        <div className="mt-3 space-y-1.5 border-t border-white/[0.06] pt-3">
          {figures.slice(0, 3).map((item) => (
            <div key={item.name} className="flex justify-between text-[11px] text-muted">
              <span className="truncate">{item.name}</span>
              <span className="font-mono">{item.wickets}/{item.runs}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
