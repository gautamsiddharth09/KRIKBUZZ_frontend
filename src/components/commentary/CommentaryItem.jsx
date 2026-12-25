import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { AlertOctagon } from 'lucide-react';
import { BALL_STYLES } from '../../utils/constants.js';
import { ballLabel, ballTone, cn, formatClock, resultOf } from '../../utils/format.js';
import AiCommentaryLabel from './AiCommentaryLabel.jsx';

/**
 * A single ball in the commentary timeline.
 * - `id="ball-seq-<seq>"` is the scroll/link target for [Ball #<seq>] citations.
 * - When highlighted from a voice/typed answer, the card scrolls into view and
 *   flashes a ring so the cited delivery is unmistakable on both mobile & desktop.
 */
export default function CommentaryItem({ ball, aiText, aiSource, highlighted = false, highlightKey = 0 }) {
  const tone = ballTone(ball);
  const itemRef = useRef(null);
  const lastKeyRef = useRef(highlightKey);

  useEffect(() => {
    if (!highlighted || !itemRef.current) return;
    // Only scroll on a fresh citation click, not when a stale highlight clears.
    if (lastKeyRef.current === highlightKey) return;
    lastKeyRef.current = highlightKey;
    itemRef.current.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
  }, [highlighted, highlightKey]);

  return (
    <motion.li
      ref={itemRef}
      layout
      id={`ball-seq-${ball.seq}`}
      data-ball-seq={ball.seq}
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      className={cn(
        'relative scroll-mt-24 border-l border-white/[0.06] pb-5 pl-6 transition-colors last:border-transparent',
        highlighted && 'rounded-xl border-lime/50 bg-lime/[0.07] ring-2 ring-lime/40',
      )}
    >
      <span className={cn('absolute -left-[9px] top-0 grid h-[18px] w-[18px] place-items-center rounded-full border text-[9px] font-bold', BALL_STYLES[tone])}>
        {ballLabel(ball)}
      </span>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-bold text-body">
            Over {ball.over}.{ball.ball}
          </span>
          <span className={cn('rounded-md border px-2 py-0.5 text-[10px] font-bold', BALL_STYLES[tone])}>
            {resultOf(ball)}
          </span>
          {ball.extraType !== 'none' && (
            <span className="rounded-md bg-warning/10 px-1.5 py-0.5 text-[10px] font-semibold text-warning">
              {ball.extraType}
            </span>
          )}
        </div>
        <time className="font-mono text-[10px] text-muted" dateTime={ball.timestamp}>
          {formatClock(ball.timestamp)}
        </time>
      </div>

      <p className="mt-2 text-sm leading-relaxed text-muted">
        {ball.isWicket ? (
          <span className="font-semibold text-danger">Wicket! </span>
        ) : null}
        {ball.totalRuns ?? ball.runs} run{(ball.totalRuns ?? ball.runs) === 1 ? '' : 's'} on the ball
        {ball.batsman ? ` · ${ball.batsman}` : ''}
        {ball.bowler ? ` to ${ball.bowler}` : ''}.
      </p>

      {aiText ? (
        <div className="mt-2 rounded-xl border border-violetGlow/20 bg-violetGlow/[0.06] px-3 py-2.5">
          <AiCommentaryLabel source={aiSource} />
          <p className="mt-1.5 text-sm text-body">{aiText}</p>
        </div>
      ) : (
        <div className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-muted">
          <AlertOctagon className="h-3.5 w-3.5" aria-hidden="true" />
          AI commentary generating…
        </div>
      )}
    </motion.li>
  );
}
