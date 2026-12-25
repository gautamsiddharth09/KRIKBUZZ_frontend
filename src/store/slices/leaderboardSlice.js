import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { predictionService } from '../../services/predictionService.js';

const initialState = {
  entries: [],
  myRank: null,
  matchId: null,
  status: 'idle',
  error: null,
  updatedAt: null,
};

export const fetchLeaderboard = createAsyncThunk(
  'leaderboard/fetch',
  async (matchId, { rejectWithValue }) => {
    try {
      return await predictionService.leaderboard(matchId);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

const leaderboardSlice = createSlice({
  name: 'leaderboard',
  initialState,
  reducers: {
    leaderboardReceived(state, action) {
      const board = action.payload;
      if (!board || (state.matchId && board.matchId !== state.matchId && state.entries.length)) return;
      state.entries = board.entries || [];
      state.myRank = board.myRank || null;
      state.matchId = board.matchId;
      state.updatedAt = board.generatedAt;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLeaderboard.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchLeaderboard.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.entries = action.payload.entries;
        state.myRank = action.payload.myRank;
        state.matchId = action.payload.matchId;
        state.updatedAt = action.payload.generatedAt;
      })
      .addCase(fetchLeaderboard.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      });
  },
});

export const { leaderboardReceived } = leaderboardSlice.actions;
export default leaderboardSlice.reducer;
