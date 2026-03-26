import axios from 'axios';

// ROTATION DES CLÉs (OMDb a une limite de 1000/jour par clé)
// Si l'une d'elles affiche 401, on passe à la suivante
const OMDB_KEYS = ['7f7ab701', 'cc83bb62', 'c22cb980', '5f27a42b'];
let currentKeyIndex = 0;

const OMDB_BASE_URL = 'https://www.omdbapi.com/';

const omdbClient = axios.create({
  baseURL: OMDB_BASE_URL,
  timeout: 10000
});

export const tmdbApi = {
  getNextKey: () => {
    currentKeyIndex = (currentKeyIndex + 1) % OMDB_KEYS.length;
    return OMDB_KEYS[currentKeyIndex];
  },

  searchMovies: async (searchTerm, page = 1) => {
    try {
      const resp = await omdbClient.get('/', { params: { apikey: OMDB_KEYS[currentKeyIndex], s: searchTerm, type: 'movie', page } });
      if (resp.data.Response === 'False' && resp.data.Error?.includes('Key')) {
        tmdbApi.getNextKey();
      }
      if (resp.data.Response === 'True') {
        return resp.data.Search.map(m => ({ id: m.imdbID, title: m.Title, poster_path: m.Poster !== 'N/A' ? m.Poster : null, year: m.Year, type: 'movie' }));
      }
      return [];
    } catch (e) { return []; }
  },

  searchSeries: async (searchTerm, page = 1) => {
    try {
      const resp = await omdbClient.get('/', { params: { apikey: OMDB_KEYS[currentKeyIndex], s: searchTerm, type: 'series', page } });
      if (resp.data.Response === 'False' && resp.data.Error?.includes('Key')) {
        tmdbApi.getNextKey();
      }
      if (resp.data.Response === 'True') {
        return resp.data.Search.map(s => ({ id: s.imdbID, title: s.Title, poster_path: s.Poster !== 'N/A' ? s.Poster : null, year: s.Year, type: 'tv' }));
      }
      return [];
    } catch (e) { return []; }
  },

  getDetails: async (type, id) => {
    try {
      const resp = await omdbClient.get('/', { params: { apikey: OMDB_KEYS[currentKeyIndex], i: id, plot: 'full' } });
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
      const resp = await omdbClient.get('/', { params: { apikey: OMDB_KEYS[currentKeyIndex], i: id, Season: season } });
      return resp.data.Response === 'True' ? resp.data.Episodes : [];
    } catch (e) { return []; }
  },

  getCategoryData: async (type, keywords) => {
    try {
      const results = await Promise.all(keywords.map(kw => type === 'movie' ? tmdbApi.searchMovies(kw) : tmdbApi.searchSeries(kw)));
      const filtered = results.flat().filter(Boolean).filter(x => x.poster_path);
      return Array.from(new Map(filtered.map(x => [x.id, x])).values());
    } catch (e) { return []; }
  },

  getTrendingMovies: async () => {
    return await tmdbApi.getCategoryData('movie', ['Marvel', 'Action', 'Thriller', 'Horror', 'Sci-fi']);
  },

  getTrendingTV: async () => {
    return await tmdbApi.getCategoryData('tv', ['Breaking', 'Crime', 'Comedy', 'Mystery', 'Drama']);
  }
};