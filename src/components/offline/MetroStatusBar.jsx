import { useEffect, useState } from 'react';
import { Bell, BellOff, CloudOff, RotateCw, TrainFront } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks.js';
import { pushStatusChanged, toastAdded } from '../../store/slices/uiSlice.js';
import { pushService } from '../../services/pushService.js';
import { cn } from '../../utils/format.js';

/**
 * Compact status strip for Metro/Tunnel Mode and Wicket Web Push.
 * Push is opt-in; denial or unsupported browsers degrade silently to in-app
 * wicket toasts (see SocketContext) without blocking any live ball state.
 */
export default function MetroStatusBar({ matchId = 'demo' }) {
  const dispatch = useAppDispatch();
  const metro = useAppSelector((state) => state.ui.metro);
  const pushStatus = useAppSelector((state) => state.ui.pushStatus);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!pushService.isSupported()) {
      dispatch(pushStatusChanged('unsupported'));
      return;
    }
    if (pushService.permission() === 'denied') dispatch(pushStatusChanged('denied'));
  }, [dispatch]);

  const togglePush = async () => {
    if (busy) return;
    setBusy(true);
    try {
      if (pushStatus === 'subscribed') {
        await pushService.disable();
        dispatch(pushStatusChanged('idle'));
        dispatch(toastAdded({ type: 'info', message: 'Wicket push alerts turned off' }));
      } else {
        const result = await pushService.enable(matchId);
        dispatch(pushStatusChanged(result.status));
        if (result.status === 'subscribed') {
          dispatch(toastAdded({ type: 'success', message: 'Wicket alerts enabled — even in the background' }));
        } else if (result.status === 'denied') {
          dispatch(toastAdded({ type: 'info', message: 'Notifications blocked — wicket alerts will show in-app' }));
        }
      }
    } catch (error) {
      dispatch(pushStatusChanged('error'));
      dispatch(toastAdded({ type: 'error', message: error.message || 'Could not enable wicket alerts' }));
    } finally {
      setBusy(false);
    }
  };

  const pushLabel =
    pushStatus === 'subscribed'
      ? 'Wicket push on'
      : pushStatus === 'denied'
        ? 'In-app wicket alerts'
        : pushStatus === 'unsupported'
          ? 'In-app wicket alerts'
          : 'Enable wicket push';

  return (
    <div className="flex flex-wrap items-center gap-2">
      {metro !== 'online' && (
        <span
          role="status"
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider',
            metro === 'offline'
              ? 'border-warning/40 bg-warning/10 text-warning'
              : 'border-lime/30 bg-lime/10 text-lime',
          )}
        >
          {metro === 'offline' ? (
            <>
              <CloudOff className="h-3.5 w-3.5" aria-hidden="true" />
              Metro mode · offline
            </>
          ) : (
            <>
              <RotateCw className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              Catching up
            </>
          )}
          <TrainFront className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
        </span>
      )}

      <button
        type="button"
        onClick={togglePush}
        disabled={busy || pushStatus === 'unsupported'}
        aria-pressed={pushStatus === 'subscribed'}
        title={
          pushStatus === 'denied' || pushStatus === 'unsupported'
            ? 'Browser notifications are unavailable; wicket alerts appear in-app'
            : 'Toggle Web Push alerts on wickets'
        }
        className={cn(
          'inline-flex min-h-8 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold transition-colors disabled:opacity-60',
          pushStatus === 'subscribed'
            ? 'border-lime/40 bg-lime/10 text-lime'
            : 'border-white/[0.08] bg-ink-800 text-muted hover:border-violetGlow/40 hover:text-body',
        )}
      >
        {pushStatus === 'subscribed' ? (
          <Bell className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <BellOff className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        {pushLabel}
      </button>
    </div>
  );
}
