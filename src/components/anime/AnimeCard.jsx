import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Play, ChevronRight, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { translate } from '../../utils/translate';
import { useSearchParams } from 'react-router-dom';

const AnimeCard = ({ anime, index = 0, size = 'default' }) => {
  const [isFavorite, setIsFavorite] = React.useState(false);
  const images = anime.images.webp || anime.images.jpg;
  const imageUrl = images.large_image_url || images.image_url;
  
  React.useEffect(() => {
    const favorites = JSON.parse(localStorage.getItem('netanime_favorites') || '[]');
    setIsFavorite(favorites.some(f => f.mal_id === anime.mal_id));
  }, [anime.mal_id]);

  const toggleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const favorites = JSON.parse(localStorage.getItem('netanime_favorites') || '[]');
    let updated;
    if (isFavorite) {
      updated = favorites.filter(f => f.mal_id !== anime.mal_id);
    } else {
      updated = [...favorites, anime];
    }
    localStorage.setItem('netanime_favorites', JSON.stringify(updated));
    setIsFavorite(!isFavorite);
    // Dispatch event to sync other cards if needed
    window.dispatchEvent(new Event('favoritesChanged'));
  };

  React.useEffect(() => {
    const handleSync = () => {
      const favorites = JSON.parse(localStorage.getItem('netanime_favorites') || '[]');
      setIsFavorite(favorites.some(f => f.mal_id === anime.mal_id));
    };
    window.addEventListener('favoritesChanged', handleSync);
    return () => window.removeEventListener('favoritesChanged', handleSync);
  }, [anime.mal_id]);
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -5 }}
      className={`group relative overflow-hidden rounded-xl bg-dark-light transition-all duration-300 shadow-xl ${size === 'large' ? 'aspect-[3/4.5]' : 'aspect-[2/3]'}`}
    >
      <Link to={`/anime/${anime.mal_id}`} className="block h-full relative">
        <img
          src={imageUrl}
          alt={anime.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 opacity-80 group-hover:opacity-100"
          loading="lazy"
        />
        
        {/* Overlay info */}
        <div className="absolute inset-0 bg-gradient-to-t from-dark/95 via-dark/40 to-transparent group-hover:from-dark group-hover:via-dark/60 transition-all duration-300 p-4 flex flex-col justify-end">
          {/* Favorite Button */}
          <button 
            onClick={toggleFavorite}
            className={`absolute top-3 right-3 z-30 p-2 rounded-full backdrop-blur-md transition-all active:scale-95 group/heart ${isFavorite ? 'bg-primary text-white scale-110 shadow-lg shadow-primary/30' : 'bg-black/40 text-white/40 hover:text-white border border-white/5'}`}
          >
            <Heart size={16} fill={isFavorite ? "white" : "none"} className={isFavorite ? "animate-pulse" : "group-hover/heart:scale-110"} />
          </button>

          <div className="mb-2 flex items-center gap-2">
            <span className="flex items-center gap-1 text-[10px] bg-yellow-500 text-dark font-black px-1.5 py-0.5 rounded uppercase shadow-lg">
              <Star size={10} fill="currentColor" /> {anime.score || 'N/A'}
            </span>
            <span className="text-[10px] bg-white/10 text-white/80 font-bold px-1.5 py-0.5 rounded uppercase backdrop-blur-md">
              {translate(anime.type, 'type')}
            </span>
          </div>
          
          <h3 className="text-sm font-black text-white leading-tight line-clamp-1 group-hover:text-primary transition-colors">
            {anime.title_english || anime.title}
          </h3>
          
          <div className="flex items-center gap-2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <span className="bg-primary p-2 rounded-full text-white shadow-lg shadow-primary/20">
              <Play size={14} fill="white" />
            </span>
            <span className="text-xs font-bold text-white/80 uppercase tracking-tighter">Regarder</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default AnimeCard;
