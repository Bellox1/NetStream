import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Play, Check, Plus } from 'lucide-react';
import { tmdbApi } from '../api/tmdb';
import { useFavorites } from '../context/FavoritesContext';
import StreamingSection from '../components/streaming/StreamingSection';
import GlobalMixedGrid from '../components/streaming/GlobalMixedGrid';

const MoviesPage = () => {
  const { toggleFavorite, isFavorite } = useFavorites();
  
  // Queries
  const { data: trending, isLoading: loadingTrend } = useQuery({ queryKey: ['m-trend'], queryFn: () => tmdbApi.getCategoryData('movie', ['Marvel', 'Disney', 'Warner', 'Universal', 'Paramount']).then(r => r.map(m => ({ ...m, image: m.poster_path }))) });
  const { data: action, isLoading: loadingAct } = useQuery({ queryKey: ['m-act'], queryFn: () => tmdbApi.getCategoryData('movie', ['Action', 'Speed', 'War', 'Fast']).then(r => r.map(m => ({ ...m, image: m.poster_path }))) });
  const { data: scifi, isLoading: loadingSci } = useQuery({ queryKey: ['m-sci'], queryFn: () => tmdbApi.getCategoryData('movie', ['Interstellar', 'Matrix', 'Dune', 'Star Wars']).then(r => r.map(m => ({ ...m, image: m.poster_path }))) });
  const { data: thriller, isLoading: loadingThrill } = useQuery({ queryKey: ['m-thrill'], queryFn: () => tmdbApi.getCategoryData('movie', ['Inception', 'Joker', 'Sherlock', 'Identity']).then(r => r.map(m => ({ ...m, image: m.poster_path }))) });

  const isGlobalLoading = loadingTrend || loadingAct || loadingSci || loadingThrill;
  const featured = trending?.[0];

  if (isGlobalLoading && !trending) {
     return (
        <div className="min-h-screen bg-dark pt-32 px-12 space-y-20">
           <div className="h-[70vh] bg-white/5 rounded-3xl animate-pulse" />
           <div className="space-y-10">
              <div className="h-8 bg-white/5 w-64 rounded-xl animate-pulse" />
              <div className="flex gap-4 overflow-hidden">
                 {[1,2,3,4,5].map(i => <div key={i} className="min-w-[200px] aspect-[2/3] bg-white/5 rounded-2xl animate-pulse" />)}
              </div>
           </div>
        </div>
     );
  }

  return (
    <div className="min-h-screen bg-dark pb-32 overflow-x-hidden">
      {/* Hero Banner */}
      {featured && (
        <div className="relative h-[85vh] w-full overflow-hidden mb-12 shadow-[0_45px_120px_rgba(0,0,0,1)]">
          <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-dark via-dark/20 to-transparent z-10" />
          <div className="absolute inset-0 bg-gradient-to-r from-dark/95 via-transparent to-transparent z-10" />
          <img src={featured.image || featured.poster_path} className="w-full h-full object-cover object-top animate-pan brightness-90 shadow-2xl" alt="Hero" />
          <div className="absolute bottom-32 left-4 md:left-24 z-20 max-w-5xl px-4">
             <div className="flex items-center gap-4 mb-10 translate-y-[-10px]">
                <span className="bg-primary px-6 py-2 rounded shadow-2xl text-[10px] font-black uppercase tracking-[0.5em] text-white italic border border-white/10">CINÉMA EXCLUSIF</span>
                <span className="text-white bg-white/5 backdrop-blur-2xl px-5 py-2 rounded text-[10px] uppercase font-black tracking-widest border border-white/5">Ultra HD • HDR</span>
             </div>
             <h1 className="text-6xl md:text-[8rem] font-black uppercase tracking-tight mb-14 leading-[0.7] italic drop-shadow-[0_40px_40px_rgba(0,0,0,1)] text-white line-clamp-2">{featured.title}</h1>
             <div className="flex items-center gap-10">
                <button className="bg-white text-black flex items-center gap-6 px-24 py-7 text-2xl font-black rounded hover:bg-white/90 transition-all shadow-2xl hover:scale-105 active:scale-95 group">
                    <Play size={44} fill="black" className="group-hover:translate-x-1 transition-transform" /> REGARDER
                </button>
                <button 
                   onClick={() => toggleFavorite({ ...featured, type: 'movie' })}
                   className={`p-7 rounded-full border-2 transition-all hover:scale-110 active:scale-90 flex items-center justify-center ${isFavorite(featured.id) ? 'bg-primary border-primary text-white shadow-primary/60' : 'bg-black/30 border-white/30 text-white hover:border-white shadow-2xl'}`}
                >
                   {isFavorite(featured.id) ? <Check size={44} /> : <Plus size={44} />}
                </button>
             </div>
          </div>
        </div>
      )}

      {/* Rows */}
      <div className="space-y-4 mb-24">
        {trending && trending.length > 0 && <StreamingSection title="Tendances Mondiales" type="movie" data={trending} />}
        {action && action.length > 0 && <StreamingSection title="Action & Adrénaline" type="movie" data={action} />}
        {scifi && scifi.length > 0 && <StreamingSection title="Odyssée Science-Fiction" type="movie" data={scifi} />}
        {thriller && thriller.length > 0 && <StreamingSection title="Mystère & Suspense" type="movie" data={thriller} />}
      </div>

      <GlobalMixedGrid />
    </div>
  );
};

export default MoviesPage;
