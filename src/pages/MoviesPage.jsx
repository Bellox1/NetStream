import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Play, Check, Plus } from 'lucide-react';
import { tmdbApi } from '../api/tmdb';
import { useFavorites } from '../context/FavoritesContext';
import StreamingSection from '../components/streaming/StreamingSection';

const MoviesPage = () => {
  const { toggleFavorite, isFavorite } = useFavorites();
  
  // Minimal Queries for Stability
  const { data: trending } = useQuery({ queryKey: ['m-trend'], queryFn: () => tmdbApi.getCategoryData('movie', 'Marvel').then(r => r.map(m => ({ ...m, image: m.poster_path }))) });
  const { data: action } = useQuery({ queryKey: ['m-act'], queryFn: () => tmdbApi.getCategoryData('movie', 'Action').then(r => r.map(m => ({ ...m, image: m.poster_path }))) });

  const featured = trending?.[0];

  return (
    <div className="min-h-screen bg-dark pb-32 overflow-x-hidden">
      {/* Hero Banner */}
      {featured && (
        <div className="relative h-[80vh] w-full overflow-hidden mb-12">
          <div className="absolute inset-0 bg-gradient-to-t from-dark via-dark/20 to-transparent z-10" />
          <img src={featured.image || featured.poster_path} className="w-full h-full object-cover object-top animate-pan brightness-90 shadow-2xl" alt="Hero" />
          <div className="absolute bottom-32 left-8 md:left-24 z-20 max-w-5xl px-4">
             <h1 className="text-6xl md:text-[8rem] font-black uppercase tracking-tight mb-14 italic drop-shadow-[0_45px_45px_rgba(0,0,0,1)] text-white line-clamp-2">{featured.title}</h1>
             <div className="flex items-center gap-10">
                <button className="bg-white text-black flex items-center gap-6 px-24 py-7 text-2xl font-black rounded hover:bg-white/90 transition-all hover:scale-105 active:scale-95 shadow-2xl">
                    <Play size={44} fill="black" /> REGARDER
                </button>
                <button 
                   onClick={() => toggleFavorite({ ...featured, type: 'movie' })}
                   className={`p-7 rounded-full border-2 transition-all hover:scale-110 active:scale-90 flex items-center justify-center ${isFavorite(featured.id) ? 'bg-primary border-primary text-white' : 'bg-black/30 border-white/30 text-white'}`}
                >
                   {isFavorite(featured.id) ? <Check size={44} /> : <Plus size={44} />}
                </button>
             </div>
          </div>
        </div>
      )}

      {/* Rows */}
      <div className="space-y-4 mb-24">
        {trending && trending.length > 0 && <StreamingSection title="Tendances" type="movie" data={trending} />}
        {action && action.length > 0 && <StreamingSection title="Blockbusters" type="movie" data={action} />}
      </div>
    </div>
  );
};

export default MoviesPage;
