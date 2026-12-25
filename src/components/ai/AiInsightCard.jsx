import { useMemo } from 'react';
import { BrainCircuit, Gauge, TrendingUp } from 'lucide-react';
import { useAppSelector } from '../../store/hooks.js';
import { makeSelectScoreboard, selectCommentary } from '../../store/selectors.js';
import { Card, CardHeader } from '../common/Card.jsx';
import { formatOvers } from '../../utils/format.js';

/** Homepage AI snapshot built only from data already received from the backend. */
export default function AiInsightCard({ matchId = 'demo' }) {
  const board = useAppSelector(useMemo(() => makeSelectScoreboard(matchId), [matchId]));
  const commentary = useAppSelector(selectCommentary);
  const latest = commentary[0];

  return (
    <Card className="relative overflow-hidden border-violetGlow/15">
      <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violetGlow to-transparent" />
      <CardHeader title="AI match insights" subtitle="Generated live from verified ball data" icon={BrainCircuit} />

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-xl border border-white/[0.05] bg-white/[0.02] p-3">
          <Gauge className="h-4 w-4 text-violetGlow-soft" aria-hidden="true" />
          <p className="mt-2 font-mono text-xl font-bold text-body">{board.runRate.toFixed(2)}</p>
          <p className="text-[10px] text-muted">Runs per over</p>
        </div>
        <div className="rounded-xl border border-white/[0.05] bg-white/[0.02] p-3">
          <TrendingUp className="h-4 w-4 text-lime" aria-hidden="true" />
          <p className="mt-2 font-mono text-xl font-bold text-body">{formatOvers(board.legalBalls)}</p>
          <p className="text-[10px] text-muted">Overs bowled</p>
        </div>
      </div>

      <div className="mt-3 rounded-xl border border-violetGlow/20 bg-violetGlow/[0.06] p-3">
        <p className="eyebrow text-violetGlow-soft">Latest AI commentary</p>
        <p className="mt-1.5 text-sm leading-relaxed text-body">
          {latest?.text || 'The first AI note will appear as soon as a delivery is bowled.'}
        </p>
      </div>

      <p className="mt-3 text-[10px] leading-relaxed text-muted">
        Statistics shown here are computed by the backend; the AI never invents numbers or player names.
      </p>
    </Card>
  );
}
