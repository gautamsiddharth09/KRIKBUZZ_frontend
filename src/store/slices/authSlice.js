import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authService } from '../../services/authService.js';

const initialState = {
  user: null,
  token: authService.getToken(),
  status: 'idle',
  error: null,
  hydrated: false,
};

const fromError = (error) => error?.message || 'Something went wrong';

export const signup = createAsyncThunk('auth/signup', async (payload, { rejectWithValue }) => {
  try {
    return await authService.signup(payload);
  } catch (error) {
    return rejectWithValue(fromError(error));
  }
});

export const login = createAsyncThunk('auth/login', async (payload, { rejectWithValue }) => {
  try {
    return await authService.login(payload);
  } catch (error) {
    return rejectWithValue(fromError(error));
  }
});

export const fetchMe = createAsyncThunk('auth/me', async (_, { rejectWithValue }) => {
  try {
    return await authService.me();
  } catch (error) {
    return rejectWithValue(fromError(error));
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      authService.clearToken();
      state.user = null;
      state.token = null;
      state.status = 'idle';
      state.error = null;
      state.hydrated = true;
    },
    clearError(state) {
      state.error = null;
    },
    userUpdated(state, action) {
      state.user = { ...state.user, ...action.payload };
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(signup.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(signup.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.hydrated = true;
      })
      .addCase(signup.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(login.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.hydrated = true;
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(fetchMe.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload;
        state.hydrated = true;
      })
      .addCase(fetchMe.rejected, (state) => {
        // An expired token is simply treated as a signed-out visitor.
        authService.clearToken();
        state.user = null;
        state.token = null;
        state.status = 'idle';
        state.hydrated = true;
      });
  },
});

export const { logout, clearError, userUpdated } = authSlice.actions;
export default authSlice.reducer;
