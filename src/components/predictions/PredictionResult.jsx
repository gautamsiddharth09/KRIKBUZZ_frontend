import { CheckCircle2, CircleSlash, MinusCircle } from 'lucide-react';
import { cn } from '../../utils/format.js';

export function pointsLabel(points) {
  if (points === 10) return { text: 'Perfect call', icon: CheckCircle2, tone: 'text-lime' };
  if (points === 3) return { text: 'Close call', icon: MinusCircle, tone: 'text-sky-300' };
  return { text: 'No points', icon: CircleSlash, tone: 'text-muted' };
}

export default function PredictionResult({ prediction, compact = false }) {
  if (!prediction) return null;

  if (prediction.status !== 'scored') {
    return (
      <div className={cn('flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02]', compact ? 'px-3 py-2' : 'px-4 py-3')}>
        <p className="text-sm text-body">
          Over {prediction.over}: <span className="font-mono text-lime">{prediction.bucket}</span>
        </p>
        <span className="rounded-full bg-white/[0.05] px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-muted">
          {prediction.status}
        </span>
      </div>
    );
  }

  const label = pointsLabel(prediction.points);

  return (
    <div className={cn('flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02]', compact ? 'px-3 py-2' : 'px-4 py-3')}>
      <div>
        <p className="eyebrow">Over {prediction.over} result</p>
        <p className="mt-1 text-sm text-body">
          You picked <span className="font-bold text-lime">{prediction.bucket}</span> · actual {prediction.actualRuns}
        </p>
      </div>
      <div className={cn('text-right', label.tone)}>
        <label.icon className="ml-auto h-4 w-4" aria-hidden="true" />
        <p className="mt-0.5 font-mono text-sm font-bold">+{prediction.points}</p>
        {!compact && <p className="text-[10px] text-muted">{label.text}</p>}
      </div>
    </div>
  );
}
