import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { aiService } from '../../services/aiService.js';
import { matchService } from '../../services/matchService.js';

const initialState = {
  commentary: [],
  matchId: null,
  conversation: [],
  answer: null,
  loading: false,
  error: null,
  lastAsked: null,
};

export const fetchCommentary = createAsyncThunk(
  'ai/commentary',
  async (matchId, { rejectWithValue }) => {
    try {
      return await matchService.commentary(matchId);
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

export const askMatch = createAsyncThunk(
  'ai/ask',
  async ({ matchId, question }, { rejectWithValue }) => {
    try {
      return { question, answer: await aiService.ask(matchId, question) };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

const aiSlice = createSlice({
  name: 'ai',
  initialState,
  reducers: {
    userQuestionAdded(state, action) {
      state.conversation.push({ role: 'user', text: action.payload, at: Date.now() });
      state.lastAsked = action.payload;
    },
    commentaryReceived(state, action) {
      const item = action.payload;
      if (!item || !Number.isFinite(item.seq)) return;
      if (state.matchId && item.matchId && item.matchId !== state.matchId) return;
      if (state.commentary.some((entry) => entry.seq === item.seq)) return;
      state.commentary.unshift(item);
      state.commentary.sort((a, b) => b.seq - a.seq);
      state.commentary = state.commentary.slice(0, 60);
    },
    commentaryHydrated(state, action) {
      state.commentary = action.payload;
    },
    conversationCleared(state) {
      state.conversation = [];
      state.answer = null;
      state.error = null;
      state.lastAsked = null;
    },
    aiErrorCleared(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCommentary.fulfilled, (state, action) => {
        state.matchId = action.meta.arg;
        state.commentary = action.payload.map((item) => ({
          seq: item.seq,
          text: item.text,
          source: item.status === 'failed' ? 'deterministic-fallback' : 'gemini',
          generatedAt: item.generatedAt,
        }));
      })
      .addCase(askMatch.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(askMatch.fulfilled, (state, action) => {
        state.loading = false;
        state.answer = action.payload.answer;
        state.conversation.push({
          role: 'assistant',
          text: action.payload.answer,
          at: Date.now(),
          grounded: true,
        });
      })
      .addCase(askMatch.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.conversation.push({
          role: 'assistant',
          text: action.payload || 'I could not reach the match data right now.',
          at: Date.now(),
          error: true,
        });
      });
  },
});

export const { userQuestionAdded, commentaryReceived, commentaryHydrated, conversationCleared, aiErrorCleared } =
  aiSlice.actions;
export default aiSlice.reducer;
