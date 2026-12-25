/**
 * Pure (and therefore unit-testable) Catch-Up summary builder.
 *
 * Replay can arrive from two sources at once:
 *   1. `GET /api/matches/:id/balls?since=<seq>` (HTTP catch-up)
 *   2. Socket.IO `ball` replay on `subscribe` (live transport catch-up)
 * Both may contain the same deliveries. We dedupe strictly by `seq`, sort
 * ascending, and derive the summary from the resulting unique ball list.
 */
export function buildCatchUpSummary(balls = [], sinceSeq = 0) {
  const unique = new Map();
  for (const ball of balls) {
    const seq = Number(ball?.seq);
    if (!Number.isFinite(seq) || seq <= Number(sinceSeq) || unique.has(seq)) continue;
    unique.set(seq, ball);
  }
  const ordered = [...unique.values()].sort((a, b) => a.seq - b.seq);
  if (!ordered.length) return null;

  let runs = 0;
  let wickets = 0;
  let boundaries = 0;
  let sixes = 0;
  const turningPoints = [];

  for (const ball of ordered) {
    const total = Number(ball.totalRuns ?? ball.runs ?? 0);
    runs += total;
    if (ball.isWicket) {
      wickets += 1;
      turningPoints.push({
        seq: ball.seq,
        kind: 'wicket',
        label: `Wicket · ${ball.batsman || 'batter'} (${ball.wicketType || 'out'})`,
      });
    }
    if (total >= 4) boundaries += 1;
    if (total >= 6) sixes += 1;
    if (total >= 6) {
      turningPoints.push({
        seq: ball.seq,
        kind: 'six',
        label: `Six by ${ball.batsman || 'batter'} · Over ${ball.over}.${ball.ball}`,
      });
    }
  }

  return {
    sinceSeq: Number(sinceSeq),
    lastSeq: ordered[ordered.length - 1].seq,
    ballCount: ordered.length,
    runs,
    wickets,
    boundaries,
    sixes,
    // Cap the highlight list so the card stays compact on a phone screen.
    turningPoints: turningPoints.slice(0, 3),
  };
}
