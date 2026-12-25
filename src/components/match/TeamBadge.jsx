import { cn } from '../../utils/format.js';

export default function TeamBadge({ team, size = 'md', className }) {
  const sizes = { sm: 'h-9 w-9 text-[10px]', md: 'h-12 w-12 text-xs', lg: 'h-16 w-16 text-sm' };
  return (
    <span
      className={cn(
        'grid shrink-0 place-items-center rounded-2xl border border-white/10 font-display font-extrabold text-ink-950 shadow-card',
        sizes[size],
        className,
      )}
      style={{ background: `linear-gradient(135deg, ${team?.color || '#B7F34A'}, #f8fafc)` }}
      aria-label={team?.name || 'Team'}
      title={team?.name}
    >
      {team?.short || '?'}
    </span>
  );
}
