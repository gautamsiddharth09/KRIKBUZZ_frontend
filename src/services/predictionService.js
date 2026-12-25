import api from './api.js';

export const predictionService = {
  async submit(matchId, payload) {
    const { data } = await api.post(`/api/matches/${matchId}/predictions`, payload);
    return data;
  },

  async mine(matchId) {
    const { data } = await api.get(`/api/matches/${matchId}/predictions/me`);
    return data.predictions;
  },

  async leaderboard(matchId) {
    const { data } = await api.get(`/api/matches/${matchId}/leaderboard`);
    return data;
  },
};
