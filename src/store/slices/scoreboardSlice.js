import { createSlice } from '@reduxjs/toolkit';

const emptyEntry = () => ({
  matchId: null,
  innings: 1,
  runs: 0,
  wickets: 0,
  legalBalls: 0,
  runRate: 0,
  target: null,
  lastOverRuns: 0,
  lastSeq: 0,
  recentBalls: [],
  status: 'idle',
  error: null,
});

const initialState = { byMatch: {} };

const ensure = (state, matchId) => {
  if (!state.byMatch[matchId]) state.byMatch[matchId] = { ...emptyEntry(), matchId };
  return state.byMatch[matchId];
};

/**
 * Realtime ball ingestion.
 * lastSeq is the single source of truth for de-duplication: a replayed ball,
 * a duplicate socket event or an out-of-order delivery can never increment
 * the score twice. The authoritative score snapshot from the backend is used
 * so client and server can never drift.
 */
const scoreboardSlice = createSlice({
  name: 'scoreboard',
  initialState,
  reducers: {
    ballReceived(state, action) {
      const ball = action.payload;
      if (!ball?.matchId || !Number.isFinite(ball.seq)) return;
      const entry = ensure(state, ball.matchId);
      if (ball.seq <= entry.lastSeq) return;

      entry.lastSeq = ball.seq;
      if (ball.score) {
        entry.runs = ball.score.runs;
        entry.wickets = ball.score.wickets;
        entry.legalBalls = ball.score.legalBalls;
        entry.runRate = ball.score.runRate;
        entry.target = ball.score.target;
        entry.innings = ball.score.innings;
      } else {
        // Defensive fallback for hand-crafted /ws clients without a snapshot.
        entry.runs += Number(ball.totalRuns ?? ball.runs ?? 0);
        if (ball.isLegal) entry.legalBalls += 1;
        if (ball.isWicket) entry.wickets += 1;
      }

      entry.recentBalls.unshift({ ...ball, clientKey: `${ball.matchId}:${ball.seq}` });
      entry.recentBalls.sort((a, b) => b.seq - a.seq);
      entry.recentBalls = entry.recentBalls.slice(0, 24);
      entry.status = 'live';
    },
    scoreUpdated(state, action) {
      const { matchId, score } = action.payload || {};
      if (!matchId || !score) return;
      const entry = ensure(state, matchId);
      // A score event carries seq; ignore it when scoreboard is already ahead.
      if (score.seq && score.seq <= entry.lastSeq) return;
      entry.runs = score.runs;
      entry.wickets = score.wickets;
      entry.legalBalls = score.legalBalls;
      entry.runRate = score.runRate;
      entry.target = score.target;
      entry.innings = score.innings;
      if (score.lastOverRuns !== undefined) entry.lastOverRuns = score.lastOverRuns;
    },
    hydrateScoreboard(state, action) {
      const { matchId, match, balls = [] } = action.payload;
      const entry = ensure(state, matchId);
      entry.innings = match?.innings || 1;
      entry.runs = match?.score || 0;
      entry.wickets = match?.wickets || 0;
      entry.legalBalls = match?.legalBalls || 0;
      entry.runRate = match?.runRate || 0;
      entry.target = match?.target ?? null;
      entry.lastOverRuns = match?.lastOverRuns || 0;
      entry.recentBalls = [...balls]
        .sort((a, b) => b.seq - a.seq)
        .slice(0, 24)
        .map((ball) => ({ ...ball, replay: true, clientKey: `${ball.matchId}:${ball.seq}` }));
      const newest = entry.recentBalls[0]?.seq || 0;
      // Replay must not lower the watermark if live events already arrived.
      entry.lastSeq = Math.max(entry.lastSeq, newest, Number(match?.seq) || 0);
      entry.status = 'live';
    },
    scoreboardStatus(state, action) {
      const { matchId, status, error = null } = action.payload;
      ensure(state, matchId).status = status;
      ensure(state, matchId).error = error;
    },
    resetScoreboard(state, action) {
      delete state.byMatch[action.payload];
    },
  },
});

export const { ballReceived, scoreUpdated, hydrateScoreboard, scoreboardStatus, resetScoreboard } =
  scoreboardSlice.actions;
export default scoreboardSlice.reducer;
