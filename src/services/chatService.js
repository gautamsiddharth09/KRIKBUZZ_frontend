import api from './api.js';

export const chatService = {
  async recent(matchId) {
    const { data } = await api.get(`/api/matches/${matchId}/chat`);
    return data.messages;
  },

  async send(matchId, text) {
    const { data } = await api.post(`/api/matches/${matchId}/chat`, { text });
    return data.message;
  },
};
