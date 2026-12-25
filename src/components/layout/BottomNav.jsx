import { NavLink } from 'react-router-dom';
import { BarChart3, Bot, Home, Radio, Trophy } from 'lucide-react';
import { cn } from '../../utils/format.js';

const ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/live', label: 'Live', icon: Radio },
  { to: '/predictions', label: 'Predict', icon: BarChart3 },
  { to: '/leaderboard', label: 'Ranks', icon: Trophy },
  { to: '/assistant', label: 'AI', icon: Bot },
];

export default function BottomNav() {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 border-t border-white/[0.07] bg-ink-950/95 pb-[max(0.25rem,env(safe-area-inset-bottom))] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] backdrop-blur-xl md:hidden"
      aria-label="Bottom navigation"
    >
      <div className="grid grid-cols-5">
        {ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex min-h-[62px] flex-col items-center justify-center gap-1 py-2 text-[10px] font-semibold transition-colors active:scale-95',
                isActive ? 'text-lime' : 'text-muted',
              )
            }
          >
            {({ isActive }) => (
              <>
                <span className={cn('grid h-9 w-12 place-items-center rounded-xl transition-colors', isActive && 'bg-lime/15')}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                {label}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
