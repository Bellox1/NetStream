import React, { createContext, useContext, useState, useEffect } from 'react';

const FavoritesContext = createContext();

export const FavoritesProvider = ({ children }) => {
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem('netanime_favorites');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('netanime_favorites', JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (item) => {
    if (!item) return;
    
    // On normalise l'ID pour gérer mal_id (anime) et id (omdb/tmdb)
    const itemId = item.id || item.mal_id || item.imdbID;
    
    setFavorites(prev => {
      const existing = prev.find(f => (f.id || f.mal_id) === itemId);
      
      if (existing) {
        return prev.filter(f => (f.id || f.mal_id) !== itemId);
      }
      
      const newFav = {
        ...item,
        id: itemId, // On s'assure d'avoir un champ id consistant
        title: item.title || item.name || item.title_english,
        image: item.image || item.poster_path || (item.images?.jpg?.large_image_url),
        type: item.type || (item.totalSeasons ? 'tv' : 'movie')
      };
      
      return [...prev, newFav];
    });
  };

  const isFavorite = (id) => {
    if (!id) return false;
    return favorites.some(f => (f.id || f.mal_id) === id);
  };

  const removeFavorite = (id) => {
    setFavorites(prev => prev.filter(f => (f.id || f.mal_id) !== id));
  };

  return (
    <FavoritesContext.Provider value={{ favorites, toggleFavorite, isFavorite, removeFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};
