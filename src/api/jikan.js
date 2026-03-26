import axios from 'axios';

const BASE_URL = 'https://api.jikan.moe/v4';

const jikanClient = axios.create({
  baseURL: BASE_URL,
});

// Helper for rate limiting (Jikan doesn't handle many parallel requests)
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const jikanApi = {
  getTopAnime: async (filter = 'bypopularity', page = 1) => {
    const response = await jikanClient.get(`/top/anime`, {
      params: { filter, page, limit: 20 },
    });
    return response.data;
  },

  getAnimeByCategory: async (genreId, limit = 20) => {
    const response = await jikanClient.get(`/anime`, {
      params: { genres: genreId, order_by: 'score', sort: 'desc', limit },
    });
    return response.data;
  },

  getRecentAnime: async () => {
    const response = await jikanClient.get(`/seasons/now`, {
      params: { limit: 20 },
    });
    return response.data;
  },

  getAnimeDetails: async (id) => {
    const response = await jikanClient.get(`/anime/${id}/full`);
    return response.data.data;
  },

  getAnimeCharacters: async (id) => {
    const response = await jikanClient.get(`/anime/${id}/characters`);
    return response.data.data;
  },

  getAnimeEpisodes: async (id, page = 1) => {
    const response = await jikanClient.get(`/anime/${id}/episodes`, {
      params: { page },
    });
    return response.data;
  },

  searchAnime: async (query, page = 1, options = {}) => {
    const params = { q: query, page, limit: 20, ...options };
    const response = await jikanClient.get(`/anime`, { params });
    return response.data;
  },

  getGenres: async () => {
    const response = await jikanClient.get('/genres/anime');
    return response.data.data;
  },

  getAnimeRelations: async (id) => {
    const response = await jikanClient.get(`/anime/${id}/relations`);
    return response.data;
  }
};
