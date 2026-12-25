import { configureStore } from '@reduxjs/toolkit';
import { setTokenProvider } from '../services/api.js';
import { authService } from '../services/authService.js';

import auth from './slices/authSlice.js';
import match from './slices/matchSlice.js';
import scoreboard from './slices/scoreboardSlice.js';
import prediction from './slices/predictionSlice.js';
import leaderboard from './slices/leaderboardSlice.js';
import chat from './slices/chatSlice.js';
import ai from './slices/aiSlice.js';
import ui from './slices/uiSlice.js';

// Axios reads the latest token from the auth service on every request.
setTokenProvider(() => authService.getToken());

/** The single Redux store that powers all shared frontend state. */
export const store = configureStore({
  reducer: { auth, match, scoreboard, prediction, leaderboard, chat, ai, ui },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Socket payloads are plain JSON; keep the check for everything else.
        ignoredActions: ['ui/toastAdded'],
      },
    }),
  devTools: import.meta.env.DEV,
});
