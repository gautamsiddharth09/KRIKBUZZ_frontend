import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks.js';
import { selectToasts } from '../../store/selectors.js';
import { toastRemoved } from '../../store/slices/uiSlice.js';

const ICONS = { success: CheckCircle2, error: XCircle, info: Info };
const TONES = {
  success: 'border-success/40 text-success',
  error: 'border-danger/40 text-danger',
  info: 'border-lime/30 text-lime',
};

function Toast({ toast, onDismiss }) {
  const Icon = ICONS[toast.type] || Info;

  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), 4500);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 20 }}
      className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-xl border border-white/[0.08] bg-ink-700 px-4 py-3 shadow-card"
      role="status"
    >
      <Icon className={`h-5 w-5 shrink-0 ${TONES[toast.type]?.split(' ')[1] || 'text-lime'}`} aria-hidden="true" />
      <p className="flex-1 text-sm text-body">{toast.message}</p>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        className="rounded-lg p-2 text-muted transition-colors hover:text-body"
        aria-label="Dismiss notification"
      >
        <X className="h-4 w-4" />
      </button>
    </motion.div>
  );
}

export default function ToastHost() {
  const toasts = useAppSelector(selectToasts);
  const dispatch = useAppDispatch();
  const dismiss = (id) => dispatch(toastRemoved(id));

  return (
    <div className="pointer-events-none fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] right-4 z-[70] flex w-[calc(100%-2rem)] flex-col items-end gap-2 md:bottom-6">
      <AnimatePresence>
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} onDismiss={dismiss} />
        ))}
      </AnimatePresence>
    </div>
  );
}
