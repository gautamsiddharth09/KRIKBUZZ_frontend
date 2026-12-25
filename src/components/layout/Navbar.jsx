import { NavLink, Link } from 'react-router-dom';
import { LogOut, Menu, Radio, UserRound, X } from 'lucide-react';
import Logo from '../common/Logo.jsx';
import Button from '../common/Button.jsx';
import { useAppDispatch, useAppSelector } from '../../store/hooks.js';
import { selectIsAuthenticated, selectUser } from '../../store/selectors.js';
import { logout } from '../../store/slices/authSlice.js';
import { sidebarToggled } from '../../store/slices/uiSlice.js';
import { NAV_ITEMS } from '../../utils/constants.js';
import { cn } from '../../utils/format.js';

export default function Navbar() {
  const dispatch = useAppDispatch();
  const authenticated = useAppSelector(selectIsAuthenticated);
  const user = useAppSelector(selectUser);

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-ink-950/85 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.key}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'relative rounded-lg px-3 py-2 text-[13px] font-medium transition-colors',
                  isActive ? 'text-lime' : 'text-muted hover:text-body',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  {isActive && <span className="absolute inset-x-3 -bottom-[9px] h-0.5 rounded-full bg-lime" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <span className="hidden items-center gap-2 rounded-full border border-danger/30 bg-danger/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-danger sm:inline-flex">
            <Radio className="h-3.5 w-3.5 animate-live-pulse" aria-hidden="true" />
            Live now
          </span>

          {authenticated && (
            <Link
              to="/profile"
              aria-label="Open your profile"
              className="grid h-10 w-10 place-items-center rounded-xl border border-lime/30 bg-lime/10 font-display text-sm font-bold text-lime sm:hidden"
            >
              {user?.name?.charAt(0).toUpperCase() || <UserRound className="h-4 w-4" aria-hidden="true" />}
            </Link>
          )}

          {authenticated ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                to="/profile"
                className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-ink-800 px-3 py-2 text-xs font-semibold text-body transition-colors hover:border-lime/30"
              >
                <UserRound className="h-4 w-4 text-lime" aria-hidden="true" />
                {user?.name?.split(' ')[0]}
              </Link>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => dispatch(logout())}
                aria-label="Log out"
                title="Log out"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login">
                <Button variant="ghost" size="sm">Sign in</Button>
              </Link>
              <Link to="/signup">
                <Button size="sm">Join free</Button>
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => dispatch(sidebarToggled())}
            className="grid h-10 w-10 place-items-center rounded-xl border border-white/[0.07] bg-ink-800 text-muted lg:hidden"
            aria-label="Toggle navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}

/** Slide-down menu used on tablet widths where the bottom bar is not present. */
export function MobileMenu() {
  const dispatch = useAppDispatch();
  const open = useAppSelector((state) => state.ui.sidebarOpen);
  const authenticated = useAppSelector(selectIsAuthenticated);
  const user = useAppSelector(selectUser);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto lg:hidden">
      <button
        type="button"
        className="fixed inset-0 bg-black/70"
        onClick={() => dispatch(sidebarToggled(false))}
        aria-label="Close navigation menu"
      />
      <div className="relative mx-3 mb-4 mt-[max(0.75rem,env(safe-area-inset-top))] rounded-2xl border border-white/[0.08] bg-ink-800 p-4 shadow-card">
        <div className="mb-3 flex items-center justify-between">
          <span className="eyebrow">Navigate</span>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-xl bg-white/[0.05] text-muted"
            onClick={() => dispatch(sidebarToggled(false))}
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <nav className="grid grid-cols-2 gap-2" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.key}
              to={item.to}
              end={item.to === '/'}
              onClick={() => dispatch(sidebarToggled(false))}
              className={({ isActive }) =>
                cn(
                  'flex min-h-[46px] items-center rounded-xl px-3 py-3 text-sm font-medium',
                  isActive ? 'bg-lime/10 text-lime' : 'bg-white/[0.03] text-muted',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
          {authenticated ? (
            <>
              <Link to="/profile" onClick={() => dispatch(sidebarToggled(false))} className="flex min-h-[46px] items-center rounded-xl bg-white/[0.03] px-3 py-3 text-sm text-muted">
                {user?.name?.split(' ')[0] || 'My profile'}
              </Link>
              <button
                type="button"
                onClick={() => {
                  dispatch(logout());
                  dispatch(sidebarToggled(false));
                }}
                className="flex min-h-[46px] items-center rounded-xl bg-danger/10 px-3 py-3 text-sm font-medium text-danger"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => dispatch(sidebarToggled(false))} className="flex min-h-[46px] items-center rounded-xl bg-white/[0.03] px-3 py-3 text-sm text-muted">Sign in</Link>
              <Link to="/signup" onClick={() => dispatch(sidebarToggled(false))} className="flex min-h-[46px] items-center rounded-xl bg-lime/10 px-3 py-3 text-sm text-lime">Join free</Link>
            </>
          )}
        </nav>
      </div>
    </div>
  );
}
