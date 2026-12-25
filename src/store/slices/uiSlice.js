import { createSlice } from '@reduxjs/toolkit';

let toastId = 0;

const initialState = {
  connection: 'connecting', // connecting | connected | reconnecting | disconnected
  sidebarOpen: false,
  toasts: [],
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
  },
});

export const { connectionChanged, sidebarToggled, toastAdded, toastRemoved } = uiSlice.actions;
export default uiSlice.reducer;
