import { Link } from 'react-router-dom';
import { Github, HeartPulse, Radio } from 'lucide-react';
import Logo from '../common/Logo.jsx';

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-white/[0.06] bg-ink-900/60 pb-[calc(5rem+env(safe-area-inset-bottom))] sm:mt-16 md:pb-8">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
              Every Ball. Every Moment. Every Fan. 
            </p>
            
          </div>

          <div>
            <h3 className="eyebrow">Explore</h3>
            <ul className="mt-3 text-sm text-muted">
              <li><Link className="inline-block py-2 hover:text-lime" to="/live">Live matches</Link></li>
              <li><Link className="inline-block py-2 hover:text-lime" to="/predictions">Predictions</Link></li>
              <li><Link className="inline-block py-2 hover:text-lime" to="/leaderboard">Leaderboard</Link></li>
              <li><Link className="inline-block py-2 hover:text-lime" to="/assistant">Ask The Match</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="eyebrow">Account</h3>
            <ul className="mt-3 text-sm text-muted">
              <li><Link className="inline-block py-2 hover:text-lime" to="/profile">My profile</Link></li>
              <li><Link className="inline-block py-2 hover:text-lime" to="/login">Sign in</Link></li>
              <li><Link className="inline-block py-2 hover:text-lime" to="/signup">Create account</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="eyebrow">Platform</h3>
           
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs text-muted">
              Built with <HeartPulse className="h-3.5 w-3.5 text-danger" aria-hidden="true" /> for cricket
            </span>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/[0.06] pt-6 text-xs text-muted sm:flex-row">
          <span>© {new Date().getFullYear()} KRIKBUZZ LIVE. All rights reserved.</span>
          <span className="flex items-center gap-2">
           Powered by KRIKBUZZ LIVE
          </span>
        </div>
      </div>
    </footer>
  );
}
