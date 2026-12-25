import { Link } from 'react-router-dom';
import { cn } from '../../utils/format.js';

/** Original KRIKBUZZ LIVE mark: a cricket ball trail rendered as a signal pulse. */
export function LogoMark({ className }) {
  return (
    <svg viewBox="0 0 40 40" className={cn('h-9 w-9', className)} role="img" aria-label="Krikbuzz Live logo">
      <defs>
        <linearGradient id="kbMark" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#B7F34A" />
          <stop offset="100%" stopColor="#A78BFA" />
        </linearGradient>
      </defs>
      <path d="M4 25c6-1 8-9 14-9 4 0 5 5 9 5 2.6 0 5-1.6 9-5" fill="none" stroke="url(#kbMark)" strokeWidth="3" strokeLinecap="round" />
      <circle cx="29" cy="12" r="6" fill="#B7F34A" />
      <circle cx="29" cy="12" r="2.2" fill="#080B10" opacity="0.55" />
      <path d="M6 31h11" stroke="#A78BFA" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
    </svg>
  );
}

export default function Logo({ compact = false, className }) {
  return (
    <Link to="/" className={cn('group inline-flex items-center gap-2.5', className)} aria-label="Krikbuzz Live home">
      <LogoMark className="transition-transform duration-300 group-hover:-rotate-6" />
      <span className="leading-none">
        <span className="block font-display text-base font-extrabold tracking-tight text-body sm:text-lg">
          KRIK<span className="text-lime">BUZZ</span>
        </span>
        {!compact && (
          <span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.34em] text-muted">Live</span>
        )}
      </span>
    </Link>
  );
}
