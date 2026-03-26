import axios from 'axios';
const OMDB_API_KEY = '7f7ab701';
const keywords = ['Marvel', 'Breaking', 'Crime', 'Office', 'Crown'];

async function test() {
  for (const kw of keywords) {
    const res = await axios.get('https://www.omdbapi.com/', {
      params: { apikey: OMDB_API_KEY, s: kw, type: 'series' }
    });
    console.log(`Keyword: ${kw}, Response: ${res.data.Response}, Count: ${res.data.Search?.length || 0}`);
    if (res.data.Search) {
        console.log(`First item: ${res.data.Search[0].Title}, Poster: ${res.data.Search[0].Poster}`);
    }
  }
}

test();
