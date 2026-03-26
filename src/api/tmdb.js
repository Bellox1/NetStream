import axios from 'axios';

const OMDB_API_KEY = '7f7ab701'; // Unique key to keep it simple
const OMDB_BASE_URL = 'https://www.omdbapi.com/';

const omdbClient = axios.create({
  baseURL: OMDB_BASE_URL,
  timeout: 5000
});

export const tmdbApi = {
  searchMovies: async (searchTerm, page = 1) => {
    try {
      const resp = await omdbClient.get('/', { params: { apikey: OMDB_API_KEY, s: searchTerm, type: 'movie', page } });
      if (resp.data.Response === 'True') {
        return resp.data.Search.map(m => ({ id: m.imdbID, title: m.Title, poster_path: m.Poster !== 'N/A' ? m.Poster : null, year: m.Year, type: 'movie' }));
      }
      return [];
    } catch (e) { return []; }
  },

  searchSeries: async (searchTerm, page = 1) => {
    try {
      const resp = await omdbClient.get('/', { params: { apikey: OMDB_API_KEY, s: searchTerm, type: 'series', page } });
      if (resp.data.Response === 'True') {
        return resp.data.Search.map(s => ({ id: s.imdbID, title: s.Title, poster_path: s.Poster !== 'N/A' ? s.Poster : null, year: s.Year, type: 'tv' }));
      }
      return [];
    } catch (e) { return []; }
  },

  getDetails: async (type, id) => {
    try {
      const resp = await omdbClient.get('/', { params: { apikey: OMDB_API_KEY, i: id, plot: 'short' } });
      if (resp.data.Response === 'True') {
        const d = resp.data;
        return {
          id: d.imdbID, title: d.Title, name: d.Title, poster_path: d.Poster !== 'N/A' ? d.Poster : null,
          vote_average: parseFloat(d.imdbRating) || 0, year: d.Year, release_date: d.Released,
          overview: d.Plot, cast: d.Actors?.split(', ') || [], director: d.Director,
          genres: d.Genre?.split(', ') || [], runtime: d.Runtime,
          totalSeasons: d.totalSeasons || 1, imdbRating: d.imdbRating
        };
      }
      return null;
    } catch (e) { return null; }
  },

  getEpisodes: async (id, season = 1) => {
    try {
      const resp = await omdbClient.get('/', { params: { apikey: OMDB_API_KEY, i: id, Season: season } });
      return resp.data.Response === 'True' ? resp.data.Episodes : [];
    } catch (e) { return []; }
  },

  getCategoryData: async (type, keyword) => {
    return type === 'movie' ? tmdbApi.searchMovies(keyword) : tmdbApi.searchSeries(keyword);
  },

  getTrendingMovies: async () => {
    return await tmdbApi.getCategoryData('movie', 'Marvel');
  },

  getTrendingTV: async () => {
    return await tmdbApi.getCategoryData('tv', 'Breaking');
  }
};