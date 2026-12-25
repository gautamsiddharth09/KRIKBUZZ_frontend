import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { chatService } from '../../services/chatService.js';

const initialState = {
  messages: [],
  matchId: null,
  onlineCount: 0,
  sending: false,
  status: 'idle',
  error: null,
};

export const fetchChat = createAsyncThunk('chat/fetch', async (matchId, { rejectWithValue }) => {
  try {
    return await chatService.recent(matchId);
  } catch (error) {
    return rejectWithValue(error.message);
  }
});

export const sendChatMessage = createAsyncThunk(
  'chat/send',
  async ({ matchId, text }, { rejectWithValue }) => {
    try {
      return await chatService.send(matchId, text);
    } catch (error) {
      return rejectWithValue({ message: error.message, status: error.status });
    }
  },
);

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    messagesHydrated(state, action) {
      state.messages = action.payload;
      state.status = 'succeeded';
    },
    messageReceived(state, action) {
      const message = action.payload;
      if (!message?.id) return;
      if (state.matchId && message.matchId && message.matchId !== state.matchId) return;
      if (state.messages.some((item) => item.id === message.id)) return;
      state.messages.push(message);
      if (state.messages.length > 150) state.messages = state.messages.slice(-150);
    },
    onlineCountChanged(state, action) {
      state.onlineCount = Math.max(0, Number(action.payload) || 0);
    },
    clearChatError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchChat.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchChat.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.matchId = action.meta.arg;
        state.messages = action.payload;
      })
      .addCase(fetchChat.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(sendChatMessage.pending, (state) => {
        state.sending = true;
        state.error = null;
      })
      .addCase(sendChatMessage.fulfilled, (state, action) => {
        state.sending = false;
        // The socket broadcast also delivers this message; id-based dedupe applies.
        if (!state.messages.some((item) => item.id === action.payload.id)) {
          state.messages.push(action.payload);
        }
      })
      .addCase(sendChatMessage.rejected, (state, action) => {
        state.sending = false;
        state.error = action.payload?.message || 'Could not send message';
      });
  },
});

export const { messagesHydrated, messageReceived, onlineCountChanged, clearChatError } = chatSlice.actions;
export default chatSlice.reducer;
