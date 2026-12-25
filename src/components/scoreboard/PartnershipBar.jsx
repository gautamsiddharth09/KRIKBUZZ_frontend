export default function PartnershipBar({ partnership }) {
  const runs = partnership?.runs ?? 0;
  const balls = partnership?.balls ?? 0;
  const rate = balls ? ((runs * 6) / balls).toFixed(2) : '0.00';
  const width = Math.min(100, (balls / 72) * 100);

  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted">Partnership</span>
        <span className="font-mono font-semibold text-body">
          {runs} <span className="text-muted">({balls})</span>
        </span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-lime-dim to-lime transition-all duration-700"
          style={{ width: `${width}%` }}
        />
      </div>
      <p className="mt-1.5 text-[10px] text-muted">Partnership rate {rate} runs per over</p>
    </div>
  );
}
