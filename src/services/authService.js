import api from './api.js';

const TOKEN_KEY = 'krikbuzz:token';

const storage = () => (typeof window !== 'undefined' ? window.localStorage : null);

export const authService = {
  getToken: () => storage()?.getItem(TOKEN_KEY) || null,
  setToken: (token) => storage()?.setItem(TOKEN_KEY, token),
  clearToken: () => storage()?.removeItem(TOKEN_KEY),

  async signup(payload) {
    const { data } = await api.post('/api/auth/signup', payload);
    this.setToken(data.token);
    return data;
  },

  async login(payload) {
    const { data } = await api.post('/api/auth/login', payload);
    this.setToken(data.token);
    return data;
  },

  async me() {
    const { data } = await api.get('/api/auth/me');
    return data.user;
  },
};
