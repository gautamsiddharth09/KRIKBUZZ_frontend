import { cn } from '../../utils/format.js';

const TONES = {
  live: 'border-danger/40 bg-danger/15 text-danger',
  lime: 'border-lime/30 bg-lime/10 text-lime',
  violet: 'border-violetGlow/30 bg-violetGlow/10 text-violetGlow-soft',
  blue: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
  neutral: 'border-white/10 bg-white/[0.04] text-muted',
  warning: 'border-warning/30 bg-warning/10 text-warning',
};

export default function Badge({ children, tone = 'neutral', className, dot = false }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider',
        TONES[tone],
        className,
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current animate-live-pulse" />}
      {children}
    </span>
  );
}
