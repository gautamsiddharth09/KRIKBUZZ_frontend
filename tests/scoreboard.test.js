import { describe, it, expect } from 'vitest';
import reducer, { ballReceived, hydrateScoreboard } from '../src/store/slices/scoreboardSlice.js';

const ball = (seq, runs = 4) => ({
  type: 'ball',
  matchId: 'demo',
  seq,
  runs,
  totalRuns: runs,
  isLegal: true,
  isWicket: false,
  over: 1,
  ball: seq,
  score: { runs: seq * runs, wickets: 0, legalBalls: seq, runRate: 24, target: null, innings: 1 },
});

describe('scoreboard Redux slice', () => {
  it('ignores duplicate and stale ball events', () => {
    let state = reducer(undefined, ballReceived(ball(1)));
    state = reducer(state, ballReceived(ball(1)));
    state = reducer(state, ballReceived(ball(0)));
    expect(state.byMatch.demo.lastSeq).toBe(1);
    expect(state.byMatch.demo.recentBalls).toHaveLength(1);
    expect(state.byMatch.demo.runs).toBe(4);
  });

  it('uses the authoritative snapshot from the backend', () => {
    const state = reducer(undefined, ballReceived(ball(2, 6)));
    expect(state.byMatch.demo.runs).toBe(12);
    expect(state.byMatch.demo.legalBalls).toBe(2);
    expect(state.byMatch.demo.lastSeq).toBe(2);
  });

  it('dedupes replay hydration against live events', () => {
    let state = reducer(undefined, ballReceived(ball(5)));
    state = reducer(state, hydrateScoreboard({
      matchId: 'demo',
      match: { score: 20, wickets: 1, legalBalls: 5, runRate: 24, seq: 5 },
      balls: [ball(1), ball(2), ball(3), ball(4), ball(5)],
    }));
    expect(state.byMatch.demo.lastSeq).toBe(5);
    expect(state.byMatch.demo.recentBalls).toHaveLength(5);
    // A replayed seq 3 can never lower the watermark or add a duplicate.
    state = reducer(state, ballReceived(ball(3)));
    expect(state.byMatch.demo.lastSeq).toBe(5);
    expect(state.byMatch.demo.recentBalls).toHaveLength(5);
  });

  it('keeps recent balls in descending sequence and discards stale arrivals', () => {
    let state = reducer(undefined, { type: 'init' });
    for (const seq of [1, 2, 3]) state = reducer(state, ballReceived(ball(seq)));
    expect(state.byMatch.demo.recentBalls.map((item) => item.seq)).toEqual([3, 2, 1]);
    state = reducer(state, ballReceived(ball(2))); // stale duplicate after a replay
    expect(state.byMatch.demo.recentBalls.map((item) => item.seq)).toEqual([3, 2, 1]);
  });
});
