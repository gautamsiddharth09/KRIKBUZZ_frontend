import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { matchService } from '../../services/matchService.js';

const initialState = {
  matches: [],
  selectedMatch: null,
  status: 'idle',
  error: null,
  loaded: false,
  simulation: { status: 'idle', error: null },
};

export const fetchMatches = createAsyncThunk('match/list', async (_, { rejectWithValue }) => {
  try {
    return await matchService.list();
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const fetchMatch = createAsyncThunk('match/detail', async (id, { rejectWithValue }) => {
  try {
    return await matchService.get(id);
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const simulateMatch = createAsyncThunk(
  'match/simulate',
  async ({ id, action = 'tick' }, { rejectWithValue }) => {
    try {
      return await matchService.simulate(id, action);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

const matchSlice = createSlice({
  name: 'match',
  initialState,
  reducers: {
    setSelectedMatch(state, action) {
      state.selectedMatch = action.payload;
    },
    matchUpdated(state, action) {
      const { runs, ...patch } = action.payload || {};
      if (!state.selectedMatch || !patch.matchId || state.selectedMatch.matchId !== patch.matchId) return;
      // Score events carry `runs`; the Match document calls that field `score`.
      const merged = runs === undefined ? patch : { ...patch, score: runs };
      state.selectedMatch = { ...state.selectedMatch, ...merged };
      const index = state.matches.findIndex((match) => match.matchId === patch.matchId);
      if (index >= 0) state.matches[index] = { ...state.matches[index], ...merged };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMatches.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchMatches.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.matches = action.payload;
        state.loaded = true;
      })
      .addCase(fetchMatches.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(fetchMatch.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchMatch.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.selectedMatch = action.payload;
      })
      .addCase(fetchMatch.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(simulateMatch.pending, (state) => {
        state.simulation = { status: 'loading', error: null };
      })
      .addCase(simulateMatch.fulfilled, (state) => {
        state.simulation = { status: 'succeeded', error: null };
      })
      .addCase(simulateMatch.rejected, (state, action) => {
        state.simulation = { status: 'failed', error: action.payload };
      });
  },
});

export const { setSelectedMatch, matchUpdated } = matchSlice.actions;
export default matchSlice.reducer;
