import api from './api.js';

export const aiService = {
  async ask(matchId, question) {
    const { data } = await api.post(`/api/matches/${matchId}/ask`, { question });
    // Return the full envelope so voice/typed answers can render [Ball #seq]
    // citation chips backed by verified seqs from the backend.
    return { answer: data.answer, citations: data.citations || [] };
  },
};
