import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/format.js';

const VARIANTS = {
  primary: 'bg-lime text-ink-950 hover:bg-lime-soft shadow-glow font-semibold',
  secondary: 'bg-ink-700 text-body hover:bg-ink-700/80 border border-white/[0.08]',
  outline: 'border border-lime/40 text-lime hover:bg-lime/10',
  violet: 'bg-violetGlow text-ink-950 hover:bg-violetGlow-soft shadow-violet font-semibold',
  danger: 'bg-danger/15 text-danger border border-danger/30 hover:bg-danger/25',
  ghost: 'text-muted hover:text-body hover:bg-white/[0.05]',
};

const SIZES = {
  sm: 'h-10 px-3.5 text-xs sm:h-9 sm:px-3',
  md: 'h-11 px-4 text-sm',
  lg: 'h-12 px-6 text-sm',
  icon: 'h-11 w-11 sm:h-10 sm:w-10',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-xl transition-all duration-200 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
