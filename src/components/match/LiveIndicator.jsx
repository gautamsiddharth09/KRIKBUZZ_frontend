import { cn } from '../../utils/format.js';

export default function LiveIndicator({ active = true, label = 'Live', className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em]',
        active ? 'border-danger/40 bg-danger/10 text-danger' : 'border-white/10 bg-white/[0.04] text-muted',
        className,
      )}
      role={active ? 'status' : undefined}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', active ? 'bg-danger animate-live-pulse' : 'bg-muted')} />
      {label}
    </span>
  );
}
