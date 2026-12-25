import { motion } from 'framer-motion';
import { BALL_STYLES } from '../../utils/constants.js';
import { ballLabel, ballTone, cn } from '../../utils/format.js';

export default function LastSixBalls({ balls = [] }) {
  const display = [...balls].sort((a, b) => b.seq - a.seq).slice(0, 6).reverse();

  if (!display.length) {
    return <p className="text-xs text-muted">Waiting for the first delivery…</p>;
  }

  return (
    <div className="no-scrollbar flex snap-x snap-mandatory touch-pan-x items-center gap-1.5 overflow-x-auto pb-1 sm:gap-2" role="list" aria-label="Last six balls">
      {display.map((ball, index) => {
        const tone = ballTone(ball);
        return (
          <motion.span
            key={ball.clientKey || `${ball.matchId}-${ball.seq}-${index}`}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 24 }}
            role="listitem"
            title={`${ball.over}.${ball.ball} — ${ballLabel(ball)}`}
            className={cn(
              'grid h-8 w-8 shrink-0 snap-start place-items-center rounded-full border font-mono text-xs font-bold sm:h-9 sm:w-9',
              BALL_STYLES[tone],
            )}
          >
            {ballLabel(ball)}
          </motion.span>
        );
      })}
    </div>
  );
}
