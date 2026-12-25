import { createSelector } from '@reduxjs/toolkit';
import { ROLES } from '../utils/constants.js';

export const selectAuth = (state) => state.auth;
export const selectUser = (state) => state.auth.user;
export const selectIsAuthenticated = createSelector([selectAuth], (auth) => Boolean(auth.token && auth.user));
export const selectIsAdmin = createSelector([selectUser], (user) => user?.role === ROLES.ADMIN);

const EMPTY = {
  matchId: null,
  innings: 1,
  runs: 0,
  wickets: 0,
  legalBalls: 0,
  runRate: 0,
  target: null,
  lastSeq: 0,
  recentBalls: [],
  status: 'idle',
};

export const makeSelectScoreboard = (matchId) =>
  createSelector([(state) => state.scoreboard.byMatch[matchId]], (entry) => entry || EMPTY);

export const makeSelectRecentBalls = (matchId, limit = 6) =>
  createSelector([(state) => state.scoreboard.byMatch[matchId]], (entry) =>
    (entry?.recentBalls || []).slice(0, limit),
  );

export const makeSelectOpenOver = (matchId) =>
  createSelector([(state) => state.scoreboard.byMatch[matchId]], (entry) => {
    const legalBalls = entry?.legalBalls || 0;
    const currentOver = Math.floor(legalBalls / 6) + 1;
    return legalBalls % 6 === 0 ? currentOver : currentOver + 1;
  });

export const selectLeaderboard = (state) => state.leaderboard;
export const selectTopEntries = createSelector([selectLeaderboard], (board) => board.entries.slice(0, 10));
export const selectPodium = createSelector([selectLeaderboard], (board) => board.entries.slice(0, 3));
export const selectMyRank = createSelector([selectLeaderboard], (board) => board.myRank);

export const selectMatches = (state) => state.match.matches;
export const selectSelectedMatch = (state) => state.match.selectedMatch;
export const selectConnection = (state) => state.ui.connection;
export const selectToasts = (state) => state.ui.toasts;

export const selectChat = (state) => state.chat;
export const selectMessages = (state) => state.chat.messages;
export const selectAi = (state) => state.ai;
export const selectCommentary = (state) => state.ai.commentary;

/**
 * Match-scoped commentary lookup. Replay, live socket events and the HTTP
 * hydrate all share one array, so the timeline must ignore notes from another
 * match even when their seq happens to collide.
 */
export const makeSelectCommentary = (matchId) =>
  createSelector([selectCommentary], (items) =>
    items.filter((item) => !item.matchId || item.matchId === matchId),
  );
