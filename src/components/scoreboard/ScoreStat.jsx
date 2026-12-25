import { cn } from '../../utils/format.js';

export default function ScoreStat({ label, value, hint, accent = 'body' }) {
  const tones = {
    body: 'text-body',
    lime: 'text-lime',
    violet: 'text-violetGlow-soft',
    danger: 'text-danger',
    warning: 'text-warning',
  };
  return (
    <div className="rounded-xl border border-white/[0.05] bg-white/[0.02] px-2 py-2.5 sm:px-3">
      <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted sm:text-[10px] sm:tracking-[0.2em]">{label}</p>
      <p className={cn('mt-1 font-mono text-base font-bold leading-none sm:text-lg', tones[accent])}>{value}</p>
      {hint && <p className="mt-1 text-[10px] text-muted">{hint}</p>}
    </div>
  );
}
