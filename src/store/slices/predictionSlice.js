import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { predictionService } from '../../services/predictionService.js';

const initialState = {
  myPredictions: [],
  current: null,
  openOver: 1,
  submission: { status: 'idle', error: null },
  status: 'idle',
  error: null,
};

export const submitPrediction = createAsyncThunk(
  'prediction/submit',
  async ({ matchId, ...payload }, { rejectWithValue }) => {
    try {
      return await predictionService.submit(matchId, payload);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const fetchMyPredictions = createAsyncThunk(
  'prediction/mine',
  async (matchId, { rejectWithValue }) => {
    try {
      return await predictionService.mine(matchId);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

const predictionSlice = createSlice({
  name: 'prediction',
  initialState,
  reducers: {
    setOpenOver(state, action) {
      state.openOver = action.payload;
    },
    predictionReceived(state, action) {
      const prediction = action.payload;
      state.myPredictions = [
        prediction,
        ...state.myPredictions.filter((item) => !(item.matchId === prediction.matchId && item.over === prediction.over)),
      ];
      state.current = prediction;
    },
    clearSubmission(state) {
      state.submission = { status: 'idle', error: null };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(submitPrediction.pending, (state) => {
        state.submission = { status: 'loading', error: null };
      })
      .addCase(submitPrediction.fulfilled, (state, action) => {
        state.submission = { status: 'succeeded', error: null };
        state.current = action.payload.prediction;
        state.myPredictions = [action.payload.prediction, ...state.myPredictions];
      })
      .addCase(submitPrediction.rejected, (state, action) => {
        state.submission = { status: 'failed', error: action.payload };
      })
      .addCase(fetchMyPredictions.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchMyPredictions.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.myPredictions = action.payload;
      })
      .addCase(fetchMyPredictions.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      });
  },
});

export const { setOpenOver, predictionReceived, clearSubmission } = predictionSlice.actions;
export default predictionSlice.reducer;
