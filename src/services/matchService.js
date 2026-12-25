import api from './api.js';

export const matchService = {
  async list() {
    const { data } = await api.get('/api/matches');
    return data.matches;
  },

  async get(id) {
    const { data } = await api.get(`/api/matches/${id}`);
    return data.match;
  },

  async balls(id, since = 0, limit = 200) {
    const { data } = await api.get(`/api/matches/${id}/balls`, { params: { since, limit } });
    return data.balls;
  },

  async commentary(id) {
    const { data } = await api.get(`/api/matches/${id}/commentary`);
    return data.commentary;
  },

  async simulate(id, action = 'tick') {
    const { data } = await api.post(`/api/matches/${id}/simulate`, { action });
    return data;
  },
};
