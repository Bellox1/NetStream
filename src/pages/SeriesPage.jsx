import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Play, Plus, Check } from 'lucide-react';
import { tmdbApi } from '../api/tmdb';
import { useFavorites } from '../context/FavoritesContext';
import StreamingSection from '../components/streaming/StreamingSection';

const SeriesPage = () => {
  const { toggleFavorite, isFavorite } = useFavorites();
  
  // Minimal Queries
  const { data: popular } = useQuery({ queryKey: ['tv-pop'], queryFn: () => tmdbApi.getCategoryData('tv', 'Breaking').then(r => r.map(s => ({ ...s, image: s.poster_path }))) });
  const { data: crime } = useQuery({ queryKey: ['tv-cri'], queryFn: () => tmdbApi.getCategoryData('tv', 'Crime').then(r => r.map(s => ({ ...s, image: s.poster_path }))) });

  const featured = popular?.[0];

  return (
    <div className="min-h-screen bg-dark pb-32 overflow-x-hidden">
      {/* Hero Banner */}
      {featured && (
        <div className="relative h-[85vh] w-full overflow-hidden mb-12">
          <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-dark via-dark/40 to-transparent z-10" />
          <img src={featured.image || featured.poster_path} className="w-full h-full object-cover object-top animate-pan grayscale-[10%]" alt="Hero" />
          <div className="absolute bottom-32 left-8 md:left-24 z-20 max-w-6xl px-4">
             <h1 className="text-6xl md:text-[10rem] font-black uppercase tracking-tighter mb-14 leading-[0.7] italic text-white line-clamp-2 drop-shadow-[0_45px_45px_rgba(0,0,0,1)]">{featured.title}</h1>
             <div className="flex flex-wrap items-center gap-10">
                <button className="bg-white text-black flex items-center gap-5 px-24 py-7 text-2xl font-black rounded hover:bg-white/80 transition-all hover:scale-105 active:scale-95 shadow-2xl">
                    <Play size={44} fill="black" /> REPRENDRE
                </button>
                <button 
                   onClick={() => toggleFavorite({ ...featured, type: 'tv' })}
                   className={`p-7 rounded-full border-2 transition-all hover:scale-110 active:scale-90 flex items-center justify-center ${isFavorite(featured.id) ? 'bg-primary border-primary text-white shadow-primary/60' : 'bg-black/40 border-white/20 text-white'}`}
                >
                   {isFavorite(featured.id) ? <Check size={44} /> : <Plus size={44} />}
                </button>
             </div>
          </div>
        </div>
      )}

      {/* Rows */}
      <div className="space-y-4 mb-24">
        {popular && popular.length > 0 && <StreamingSection title="Séries à Succès" type="tv" data={popular} />}
        {crime && crime.length > 0 && <StreamingSection title="Thriller & Crime" type="tv" data={crime} />}
      </div>
    </div>
  );
};

export default SeriesPage;
