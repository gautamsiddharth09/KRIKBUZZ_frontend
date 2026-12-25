import { FastForward, Sparkles, X } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks.js';
import { ballHighlighted, catchUpDismissed } from '../../store/slices/uiSlice.js';
import { Card } from '../common/Card.jsx';

/**
 * Dismissible Smart Catch-Up card shown after a tunnel/offline gap.
 * Summarises deduped missed deliveries and lets fans jump straight to a
 * turning point in the commentary feed.
 */
export default function CatchUpCard({ onBallClick }) {
  const dispatch = useAppDispatch();
  const catchUp = useAppSelector((state) => state.ui.catchUp);
  if (!catchUp) return null;

  const jump = (seq) => {
    dispatch(ballHighlighted({ seq }));
    onBallClick?.(seq);
  };

  return (
    <Card className="relative border-lime/30 bg-lime/[0.04] p-4 sm:p-5" role="region" aria-label="Catch-up recap">
      <button
        type="button"
        onClick={() => dispatch(catchUpDismissed())}
        aria-label="Dismiss catch-up recap"
        className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-lg text-muted transition-colors hover:bg-white/[0.06] hover:text-body"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>

      <div className="flex items-center gap-2 pr-8">
        <FastForward className="h-4 w-4 text-lime" aria-hidden="true" />
        <h2 className="font-display text-sm font-bold text-body sm:text-base">Catch-up recap</h2>
        <span className="rounded-full border border-lime/30 bg-lime/10 px-2 py-0.5 font-mono text-[10px] text-lime">
          seq {catchUp.sinceSeq} → {catchUp.lastSeq}
        </span>
      </div>
      <p className="mt-1 text-xs text-muted">
        You were in a tunnel — {catchUp.ballCount} missed ball{catchUp.ballCount === 1 ? '' : 's'} replayed and deduped.
      </p>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Runs" value={catchUp.runs} accent="text-lime" />
        <Stat label="Wickets" value={catchUp.wickets} accent="text-danger" />
        <Stat label="Boundaries" value={catchUp.boundaries} accent="text-success" />
        <Stat label="Sixes" value={catchUp.sixes} accent="text-violetGlow-soft" />
      </div>

      {catchUp.turningPoints?.length > 0 && (
        <div className="mt-3 border-t border-white/[0.06] pt-3">
          <p className="eyebrow mb-2 inline-flex items-center gap-1.5">
            <Sparkles className="h-3 w-3 text-violetGlow" aria-hidden="true" />
            Turning points
          </p>
          <div className="flex flex-wrap gap-1.5">
            {catchUp.turningPoints.map((point) => (
              <button
                key={`${point.kind}-${point.seq}`}
                type="button"
                onClick={() => jump(point.seq)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  point.kind === 'wicket'
                    ? 'border-danger/40 bg-danger/10 text-danger hover:bg-danger/20'
                    : 'border-violetGlow/40 bg-violetGlow/10 text-violetGlow-soft hover:bg-violetGlow/20'
                }`}
              >
                <span className="font-mono font-bold">[Ball #{point.seq}]</span>
                <span className="max-w-[180px] truncate">{point.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}

function Stat({ label, value, accent }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-ink-900/70 px-3 py-2">
      <p className={`font-display text-lg font-bold leading-none ${accent}`}>{value}</p>
      <p className="mt-1 text-[10px] uppercase tracking-wider text-muted">{label}</p>
    </div>
  );
}
