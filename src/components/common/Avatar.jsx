import { cn, avatarGradient, initials } from '../../utils/format.js';

const SIZES = {
  sm: 'h-8 w-8 text-[10px]',
  md: 'h-10 w-10 text-xs',
  lg: 'h-14 w-14 text-sm',
  xl: 'h-20 w-20 text-lg',
};

export default function Avatar({ name = 'Fan', seed, size = 'md', className }) {
  return (
    <span
      className={cn(
        'grid shrink-0 place-items-center rounded-full bg-gradient-to-br font-bold text-ink-950 ring-1 ring-white/10',
        avatarGradient(seed || name),
        SIZES[size],
        className,
      )}
      title={name}
      aria-label={name}
    >
      {initials(name)}
    </span>
  );
}
