import api from './api.js';

export const aiService = {
  async ask(matchId, question) {
    const { data } = await api.post(`/api/matches/${matchId}/ask`, { question });
    return data.answer;
  },
};
