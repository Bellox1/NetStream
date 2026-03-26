import axios from 'axios';

const ANILIST_URL = 'https://graphql.anilist.co';

export const anilistApi = {
  getBanner: async (title) => {
    const query = `
      query ($search: String) {
        Media (search: $search, type: ANIME) {
          bannerImage
          coverImage {
            extraLarge
          }
        }
      }
    `;
    
    try {
      const response = await axios.post(ANILIST_URL, {
        query,
        variables: { search: title }
      });
      return response.data.data.Media;
    } catch (e) {
      return null;
    }
  }
};
