import { useMemo } from 'react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, YAxis } from 'recharts';
import { formatOvers } from '../../utils/format.js';

/** Tiny sparkline of cumulative run rate derived only from deliveries received. */
export default function RunRateChart({ balls = [] }) {
  const data = useMemo(() => {
    const ascending = [...balls].sort((a, b) => a.seq - b.seq);
    let runs = 0;
    let legal = 0;
    return ascending.slice(-30).map((ball) => {
      runs += Number(ball.totalRuns ?? ball.runs ?? 0);
      if (ball.isLegal) legal += 1;
      return {
        seq: ball.seq,
        label: `${formatOvers(legal)} ov`,
        rate: legal ? Number(((runs * 6) / legal).toFixed(2)) : 0,
      };
    });
  }, [balls]);

  if (data.length < 2) {
    return <div className="grid h-[92px] place-items-center text-[11px] text-muted">Run rate trend builds with the innings</div>;
  }

  return (
    <div className="h-[92px] w-full" aria-label="Run rate trend">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 4, left: -28, bottom: 0 }}>
          <defs>
            <linearGradient id="rateFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#B7F34A" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#B7F34A" stopOpacity={0} />
            </linearGradient>
          </defs>
          <YAxis hide domain={[0, 'dataMax + 2']} />
          <Tooltip
            contentStyle={{ background: '#151C26', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, fontSize: 11 }}
            labelStyle={{ color: '#94A3B8' }}
            formatter={(value) => [`${value} rpo`, 'Run rate']}
            labelFormatter={(_, payload) => payload?.[0]?.payload?.label || ''}
          />
          <Area type="monotone" dataKey="rate" stroke="#B7F34A" strokeWidth={2} fill="url(#rateFill)" isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
