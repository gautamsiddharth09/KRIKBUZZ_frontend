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
      return { question, ...(await aiService.ask(matchId, question)) };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  },
);

/**
 * Commentary is keyed by (matchId, seq), not seq alone: two matches can share
 * the same sequence number, and replay + live events can overlap on reconnect.
 */
const commentaryKey = (item) => `${item.matchId || ''}:${item.seq}`;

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
      // Adopt the active match when a live/replayed note arrives before the
      // initial HTTP hydrate finishes, so fast deliveries are never dropped.
      if (!state.matchId && item.matchId) state.matchId = item.matchId;
      if (state.matchId && item.matchId && item.matchId !== state.matchId) return;
      const key = commentaryKey(item);
      if (state.commentary.some((entry) => commentaryKey(entry) === key)) return;
      state.commentary.unshift(item);
      state.commentary.sort((a, b) => b.seq - a.seq);
      state.commentary = state.commentary.slice(0, 60);
    },
    commentaryHydrated(state, action) {
      const { matchId, items } = Array.isArray(action.payload)
        ? { matchId: state.matchId, items: action.payload }
        : action.payload;
      state.matchId = matchId || state.matchId;
      state.commentary = (items || []).map((item) => ({
        ...item,
        matchId: item.matchId || matchId,
        source: item.source || (item.status === 'failed' ? 'deterministic-fallback' : 'gemini'),
      }));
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
        const matchId = action.meta.arg;
        state.matchId = matchId;
        state.commentary = action.payload.map((item) => ({
          matchId,
          seq: item.seq,
          text: item.text,
          source: item.source || (item.status === 'failed' ? 'deterministic-fallback' : 'gemini'),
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
          citations: action.payload.citations || [],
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
