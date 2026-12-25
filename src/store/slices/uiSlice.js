import { createSlice } from '@reduxjs/toolkit';

let toastId = 0;

const initialState = {
  connection: 'connecting', // connecting | connected | reconnecting | disconnected
  sidebarOpen: false,
  toasts: [],
  // Metro / Tunnel state: offline flag and the reconnect catch-up summary.
  metro: 'online', // online | offline | reconnecting
  catchUp: null,
  // Voice Ask / Push capability status for graceful in-app fallbacks.
  pushStatus: 'idle', // idle | subscribed | denied | unsupported | error
  highlightedBallSeq: null,
  highlightedBallAt: 0,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    connectionChanged(state, action) {
      state.connection = action.payload;
    },
    sidebarToggled(state, action) {
      state.sidebarOpen = action.payload ?? !state.sidebarOpen;
    },
    toastAdded(state, action) {
      toastId += 1;
      state.toasts.push({
        id: toastId,
        type: action.payload.type || 'info',
        message: action.payload.message,
      });
      if (state.toasts.length > 5) state.toasts.shift();
    },
    toastRemoved(state, action) {
      state.toasts = state.toasts.filter((toast) => toast.id !== action.payload);
    },
    metroStatusChanged(state, action) {
      state.metro = action.payload;
    },
    catchUpChanged(state, action) {
      state.catchUp = action.payload;
    },
    catchUpDismissed(state) {
      state.catchUp = null;
    },
    pushStatusChanged(state, action) {
      state.pushStatus = action.payload;
    },
    ballHighlighted(state, action) {
      const seq = action.payload?.seq ?? null;
      state.highlightedBallSeq = seq;
      state.highlightedBallAt = seq ? Date.now() : 0;
    },
  },
});

export const {
  connectionChanged,
  sidebarToggled,
  toastAdded,
  toastRemoved,
  metroStatusChanged,
  catchUpChanged,
  catchUpDismissed,
  pushStatusChanged,
  ballHighlighted,
} = uiSlice.actions;
export default uiSlice.reducer;
