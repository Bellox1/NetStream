const statusMap = {
  'Currently Airing': 'En cours',
  'Finished Airing': 'Terminé',
  'Not yet aired': 'À venir',
  'Airing': 'En cours',
  'Finished': 'Terminé',
  'TBA': 'À annoncer',
};

const typeMap = {
  'TV': 'Série TV',
  'Movie': 'Film',
  'OVA': 'OAV',
  'Special': 'Spécial',
  'ONA': 'ONA',
  'Music': 'Clip TV',
};

const seasonMap = {
  'spring': 'Printemps',
  'summer': 'Été',
  'fall': 'Automne',
  'winter': 'Hiver',
};

const genreMap = {
  'Action': 'Action',
  'Adventure': 'Aventure',
  'Comedy': 'Comédie',
  'Drama': 'Drame',
  'Fantasy': 'Fantaisie',
  'Horror': 'Horreur',
  'Mystery': 'Mystère',
  'Psychological': 'Psychologique',
  'Romance': 'Romance',
  'Sci-Fi': 'Science-Fiction',
  'Slice of Life': 'Tranche de vie',
  'Sports': 'Sport',
  'Supernatural': 'Surnaturel',
  'Thriller': 'Thriller',
  'Gourmet': 'Gourmet',
  'Suspense': 'Suspense',
};

const sourceMap = {
  'Manga': 'Manga',
  'Light novel': 'Light Novel',
  'Visual novel': 'Visual Novel',
  'Original': 'Original',
  'Game': 'Jeu Vidéo',
  'Other': 'Autre',
};

export const translate = (text, type = 'status') => {
  if (!text) return 'N/A';
  const val = text.trim();
  if (type === 'status') return statusMap[val] || val;
  if (type === 'type') return typeMap[val] || val;
  if (type === 'genre') return genreMap[val] || val;
  if (type === 'season') return seasonMap[val.toLowerCase()] || val;
  if (type === 'source') return sourceMap[val] || val;
  return val;
};

export const translateText = async (text) => {
  if (!text) return '';
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=fr&dt=t&q=${encodeURIComponent(text)}`;
    const response = await fetch(url);
    const data = await response.json();
    return data[0].map(item => item[0]).join('');
  } catch (error) {
    console.error('Translation error:', error);
    return text; // Return original if fails
  }
};
