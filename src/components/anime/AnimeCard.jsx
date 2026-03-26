import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Play, Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import { translate } from '../../utils/translate';
import { useFavorites } from '../../context/FavoritesContext';

const AnimeCard = ({ anime, index = 0, size = 'default' }) => {
  const { toggleFavorite, isFavorite } = useFavorites();
  const images = anime.images.webp || anime.images.jpg;
  const imageUrl = images.large_image_url || images.image_url;
  
  const favorited = isFavorite(anime.mal_id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ delay: (index % 5) * 0.05 }}
      viewport={{ once: true }}
      className={`group relative overflow-hidden rounded-2xl bg-[#1a1a1a] transition-all duration-500 shadow-2xl border border-white/5 
        ${size === 'large' ? 'aspect-[3/4.5]' : 'aspect-[2/3]'} 
        hover:scale-[1.05] hover:z-20 hover:border-primary/50 hover:shadow-primary/20`}
    >
      <Link to={`/anime/${anime.mal_id}`} className="block h-full relative">
        <img
          src={imageUrl}
          alt={anime.title}
          className="w-full h-full object-cover transition-all duration-700 opacity-80 group-hover:opacity-100 group-hover:scale-110"
          loading="lazy"
        />
        
        {/* Quality Badge Top Left */}
        <div className="absolute top-3 left-3 z-30 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
           <span className="bg-primary px-2 py-0.5 rounded-sm text-[8px] font-black italic shadow-2xl text-white">4K UHD</span>
        </div>

        {/* Favorite Button */}
        <button 
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleFavorite({ ...anime, id: anime.mal_id, type: 'anime' }); }}
          className={`absolute top-3 right-3 z-40 p-2.5 rounded-full backdrop-blur-3xl transition-all active:scale-90 flex items-center justify-center 
            ${favorited ? 'bg-primary text-white scale-110 shadow-lg shadow-primary/40' : 'bg-black/50 text-white/40 hover:text-white border border-white/10 hover:bg-black/80'}`}
        >
          <Heart size={14} fill={favorited ? "white" : "none"} className={favorited ? "animate-pulse" : ""} />
        </button>

        {/* Main Info Overlay */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/60 to-transparent p-4 md:p-6 transition-all duration-500 group-hover:from-black">
          <div className="mb-3 flex items-center gap-2">
            <span className="flex items-center gap-1.5 text-[9px] bg-yellow-400 text-black font-black px-2 py-0.5 rounded shadow-lg shadow-yellow-500/20">
              <Star size={10} fill="black" /> {anime.score || '8.5'}
            </span>
            <span className="text-[9px] bg-white/10 text-white/90 font-black px-2 py-0.5 rounded uppercase backdrop-blur-md border border-white/5">
              {translate(anime.type, 'type')}
            </span>
          </div>
          
          <h3 className="text-sm md:text-base font-black text-white leading-tight line-clamp-2 uppercase italic tracking-tighter group-hover:text-primary transition-colors">
            {anime.title_english || anime.title}
          </h3>
          
          {/* Action indicator - Visible on mobile/touch since hover is limited */}
          <div className="flex items-center gap-3 mt-4 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all transform translate-y-2 md:group-hover:translate-y-0">
            <div className="bg-primary/95 text-white flex items-center gap-2 px-3 py-1.5 rounded-lg shadow-2xl">
               <Play size={14} fill="white" />
               <span className="text-[10px] font-black uppercase tracking-widest italic">Regarder</span>
            </div>
            <span className="text-[10px] text-white/40 font-bold uppercase tracking-widest hidden md:block">Exclusif</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default AnimeCard;
