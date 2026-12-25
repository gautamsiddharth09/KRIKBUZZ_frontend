import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { WifiOff, Wifi } from 'lucide-react';
import Navbar, { MobileMenu } from './Navbar.jsx';
import BottomNav from './BottomNav.jsx';
import Footer from './Footer.jsx';
import ToastHost from '../common/ToastHost.jsx';
import { useAppSelector } from '../../store/hooks.js';
import { selectConnection } from '../../store/selectors.js';
import { cn } from '../../utils/format.js';

function PageFallback() {
  return (
    <div className="surface p-6" role="status" aria-label="Loading page">
      <div className="skeleton h-8 w-48 rounded-lg" />
      <div className="skeleton mt-6 h-24 w-full rounded-xl" />
    </div>
  );
}

export default function AppLayout() {
  const { pathname } = useLocation();
  const connection = useAppSelector(selectConnection);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[80] focus:rounded-lg focus:bg-lime focus:px-4 focus:py-2 focus:text-ink-950"
      >
        Skip to content
      </a>
      <Navbar />
      <MobileMenu />
      <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 pb-[calc(5rem+env(safe-area-inset-bottom))] pt-4 sm:px-6 sm:pt-6 md:pb-8 lg:px-8">
        <Suspense fallback={<PageFallback />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <BottomNav />
      <ToastHost />

      {connection !== 'connected' && (
        <div
          className={cn(
            'fixed left-1/2 top-[calc(4rem+env(safe-area-inset-top)+0.5rem)] z-[65] flex max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-2 truncate rounded-full border px-3 py-1.5 text-[10px] font-semibold shadow-card sm:text-[11px]',
            connection === 'disconnected'
              ? 'border-danger/40 bg-danger/15 text-danger'
              : 'border-warning/40 bg-warning/15 text-warning',
          )}
          role="status"
        >
          {connection === 'disconnected' ? <WifiOff className="h-3.5 w-3.5" /> : <Wifi className="h-3.5 w-3.5 animate-pulse" />}
          {connection === 'disconnected' ? 'Live feed offline — reconnecting' : 'Reconnecting to live feed'}
        </div>
      )}
    </div>
  );
}
