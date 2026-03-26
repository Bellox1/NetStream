import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Play, Plus, Check, Tv } from 'lucide-react';
import { tmdbApi } from '../api/tmdb';
import { useFavorites } from '../context/FavoritesContext';
import StreamingSection from '../components/streaming/StreamingSection';
import GlobalMixedGrid from '../components/streaming/GlobalMixedGrid';

const SeriesPage = () => {
  const { toggleFavorite, isFavorite } = useFavorites();
  
  // Queries
  const { data: popular, isLoading: loadingPop } = useQuery({ queryKey: ['tv-pop'], queryFn: () => tmdbApi.getCategoryData('tv', ['Breaking', 'Chernobyl', 'Succession', 'Better']).then(r => r.map(s => ({ ...s, image: s.poster_path }))) });
  const { data: crime, isLoading: loadingCri } = useQuery({ queryKey: ['tv-cri'], queryFn: () => tmdbApi.getCategoryData('tv', ['Mindhunter', 'Narcos', 'Dexter', 'True']).then(r => r.map(s => ({ ...s, image: s.poster_path }))) });
  const { data: comedy, isLoading: loadingCom } = useQuery({ queryKey: ['tv-com'], queryFn: () => tmdbApi.getCategoryData('tv', ['The Office', 'Brooklyn', 'Friends', 'Parks']).then(r => r.map(s => ({ ...s, image: s.poster_path }))) });
  const { data: mystery, isLoading: loadingMys } = useQuery({ queryKey: ['tv-myst'], queryFn: () => tmdbApi.getCategoryData('tv', ['Dark', 'Sherlock', 'Stranger', 'Black']).then(r => r.map(s => ({ ...s, image: s.poster_path }))) });

  const isGlobalLoading = loadingPop || loadingCri || loadingCom || loadingMys;
  const featured = popular?.[0];

  if (isGlobalLoading && !popular) {
     return (
        <div className="min-h-screen bg-dark pt-32 px-12 space-y-20">
           <div className="h-[75vh] bg-white/5 rounded-3xl animate-pulse" />
           <div className="space-y-10">
              <div className="h-8 bg-white/5 w-64 rounded-xl animate-pulse" />
              <div className="flex gap-4 overflow-hidden">
                 {[1,2,3,4,5].map(i => <div key={i} className="min-w-[220px] aspect-[2/3] bg-white/5 rounded-2xl animate-pulse" />)}
              </div>
           </div>
        </div>
     );
  }

  return (
    <div className="min-h-screen bg-dark pb-32 overflow-x-hidden">
      {/* Hero Banner */}
      {featured && (
        <div className="relative h-[90vh] w-full overflow-hidden mb-12 shadow-[0_50px_130px_rgba(0,0,0,1)]">
          <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-dark via-dark/40 to-transparent z-10" />
          <div className="absolute inset-0 bg-gradient-to-r from-dark/90 via-transparent to-transparent z-10" />
          <img src={featured.image || featured.poster_path} className="w-full h-full object-cover object-top animate-pan grayscale-[15%] transition-all brightness-[0.85]" alt="Hero" />
          <div className="absolute bottom-32 left-4 md:left-24 z-20 max-w-6xl px-4">
             <div className="flex items-center gap-6 mb-12 transform -translate-y-2">
                <div className="bg-primary/95 text-white flex items-center gap-4 px-8 py-2.5 rounded shadow-2xl shadow-primary/30 uppercase font-black text-[10px] tracking-[0.5em] italic border border-white/10">
                   <Tv size={22} /> SÉRIE EXCLUSIVE
                </div>
                <span className="text-white bg-white/5 backdrop-blur-3xl px-6 py-2.5 rounded shadow-lg uppercase font-black text-[10px] tracking-widest border border-white/10">NetAnime Original</span>
             </div>
             <h1 className="text-6xl md:text-[10rem] font-black uppercase tracking-tighter mb-14 leading-[0.7] italic drop-shadow-[0_45px_45px_rgba(0,0,0,1)] text-white line-clamp-2">{featured.title}</h1>
             <div className="flex flex-wrap items-center gap-10">
                <button className="bg-white text-black flex items-center gap-5 px-24 py-7 text-2xl font-black rounded hover:bg-white/80 transition-all shadow-2xl hover:scale-105 active:scale-95 group">
                    <Play size={44} fill="black" className="group-hover:translate-x-1 transition-transform" /> REPRENDRE
                </button>
                <button 
                   onClick={() => toggleFavorite({ ...featured, type: 'tv' })}
                   className={`p-7 rounded-full border-2 transition-all hover:scale-110 active:scale-90 flex items-center justify-center ${isFavorite(featured.id) ? 'bg-primary border-primary text-white shadow-primary/60' : 'bg-black/40 border-white/30 text-white hover:border-white shadow-2xl'}`}
                >
                   {isFavorite(featured.id) ? <Check size={44} /> : <Plus size={44} />}
                </button>
             </div>
          </div>
        </div>
      )}

      {/* Rows */}
      <div className="space-y-4 mb-24">
        {popular && popular.length > 0 && <StreamingSection title="Séries les Plus Vues" type="tv" data={popular} />}
        {crime && crime.length > 0 && <StreamingSection title="Suspense & Crime" type="tv" data={crime} />}
        {comedy && comedy.length > 0 && <StreamingSection title="Comédies Légendaires" type="tv" data={comedy} />}
        {mystery && mystery.length > 0 && <StreamingSection title="Mystères Inexpliqués" type="tv" data={mystery} />}
      </div>

      <GlobalMixedGrid />
    </div>
  );
};

export default SeriesPage;
