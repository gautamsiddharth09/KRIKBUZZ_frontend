import { PREDICTION_BUCKETS } from '../../utils/constants.js';
import { cn } from '../../utils/format.js';

const ACCENTS = {
  slate: 'border-white/10 bg-white/[0.03] hover:border-white/25 text-body',
  blue: 'border-sky-500/30 bg-sky-500/[0.06] hover:border-sky-400/60 text-sky-200',
  lime: 'border-lime/30 bg-lime/[0.06] hover:border-lime/60 text-lime',
};

export default function PredictionBuckets({ value, onChange, disabled = false }) {
  return (
    <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Predict runs in the next over">
      {PREDICTION_BUCKETS.map((bucket) => {
        const active = value === bucket.id;
        return (
          <button
            key={bucket.id}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            onClick={() => onChange(bucket.id)}
            className={cn(
              'min-h-[56px] rounded-xl border px-1.5 py-3 text-center transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 sm:px-2',
              ACCENTS[bucket.accent],
              active && 'ring-2 ring-lime/40 border-lime bg-lime/10',
            )}
          >
            <span className="block font-display text-lg font-extrabold">{bucket.label}</span>
            <span className="mt-0.5 block text-[8px] uppercase tracking-normal text-muted sm:text-[9px] sm:tracking-wider">{bucket.hint}</span>
          </button>
        );
      })}
    </div>
  );
}
