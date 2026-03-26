import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { jikanApi } from '../api/jikan';
import AnimeCard from '../components/anime/AnimeCard';
import { Search, Filter, SlidersHorizontal, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const page = parseInt(searchParams.get('page') || '1');
  const genre = searchParams.get('genres') || '';
  
  const [searchTerm, setSearchTerm] = useState(query);
  const [sortBy, setSortBy] = useState(searchParams.get('order_by') || 'popularity');
  const [status, setStatus] = useState(searchParams.get('status') || '');

  const { data, isLoading, isError } = useQuery({
    queryKey: ['search', query, page, genre, sortBy, status],
    queryFn: () => jikanApi.searchAnime(query, page, { order_by: sortBy, status, genres: genre }),
    keepPreviousData: true,
  });

  const processedAnimes = React.useMemo(() => {
    if (!data?.data) return [];
    
    // Deduplicate by mal_id
    const unique = Array.from(new Map(data.data.map(item => [item.mal_id, item])).values());

    // Sort N/A (score null) to the end
    return [...unique].sort((a, b) => {
      if (a.score === null && b.score !== null) return 1;
      if (a.score !== null && b.score === null) return -1;
      return 0;
    });
  }, [data]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchParams({ q: searchTerm, page: '1', order_by: sortBy, status, genres: genre });
  };

  const handleSortChange = (e) => {
    const newSort = e.target.value;
    setSortBy(newSort);
    setSearchParams({ q: query, page: '1', order_by: newSort, status, genres: genre });
  };

  const handlePageChange = (newPage) => {
    setSearchParams({ q: query, page: newPage.toString(), genres: genre });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="container mx-auto px-4 md:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <h1 className="text-3xl font-black text-white/95 uppercase tracking-tighter">
          {query ? `Résultats pour : ${query}` : 'Explorer'}
        </h1>
        
        <form onSubmit={handleSearch} className="relative w-full max-w-md">
          <input
            type="text"
            placeholder="Rechercher à nouveau..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-dark-light border border-white/5 focus:border-primary/50 text-white rounded-xl pl-12 pr-4 py-3 outline-none transition-all duration-300"
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={20} />
          {searchTerm && (
            <button 
              type="button" 
              onClick={() => setSearchTerm('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 hover:text-white"
            >
              <X size={18} />
            </button>
          )}
        </form>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Filters Sidebar (simplified) */}
        <aside className="lg:w-64 space-y-8">
          <div className="bg-dark-light/50 border border-white/5 rounded-2xl p-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-white/40 mb-6 flex items-center gap-2">
              <SlidersHorizontal size={14} /> Filtres
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-white/60 uppercase block mb-2">Catégorie</label>
                <select 
                  className="w-full bg-dark border border-white/10 text-sm p-2.5 rounded-lg outline-none focus:border-primary/50"
                  onChange={(e) => setSearchParams({ q: query, genres: e.target.value })}
                  value={genre}
                >
                  <option value="">Tous les genres</option>
                  <option value="1">Action</option>
                  <option value="2">Aventure</option>
                  <option value="4">Comédie</option>
                  <option value="22">Romance</option>
                  <option value="27">Shonen</option>
                  <option value="10">Fantaisie</option>
                  <option value="37">Surnaturel</option>
                  <option value="8">Drame</option>
                </select>
              </div>
              
              <div>
                <label className="text-xs font-bold text-white/60 uppercase block mb-2">Trier par</label>
                <select 
                  className="w-full bg-dark border border-white/10 text-sm p-2.5 rounded-lg outline-none focus:border-primary/50"
                  onChange={handleSortChange}
                  value={sortBy}
                >
                  <option value="popularity">Popularité</option>
                  <option value="score">Mieux notés</option>
                  <option value="start_date">Plus récents</option>
                  <option value="title">A-Z</option>
                </select>
              </div>
            </div>
          </div>
          
          <div className="hidden lg:block bg-primary/10 border border-primary/20 rounded-2xl p-6 overflow-hidden relative group cursor-pointer">
            <div className="relative z-10">
              <h4 className="font-black text-primary uppercase text-xs tracking-widest mb-2">Annonce</h4>
              <p className="text-sm font-bold text-white/90">Nouveau simulateur de scans disponible !</p>
            </div>
            <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform">
              <Filter size={80} />
            </div>
          </div>
        </aside>

        {/* Results Grid */}
        <div className="flex-1">
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={i} className="aspect-[2/3] bg-white/5 rounded-xl animate-pulse"></div>
              ))}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
                {processedAnimes.map((anime, index) => (
                  <AnimeCard key={anime.mal_id} anime={anime} index={index} />
                ))}
              </div>

              {/* Pagination */}
              {data?.pagination?.last_visible_page > 1 && (
                <div className="mt-16 flex items-center justify-center gap-4">
                  <button
                    onClick={() => handlePageChange(page - 1)}
                    disabled={page === 1}
                    className="p-3 bg-white/5 border border-white/5 disabled:opacity-30 rounded-full hover:bg-white/10 transition-colors"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <div className="flex items-center gap-2">
                     <span className="text-sm font-bold bg-primary px-3 py-1 rounded-md">{page}</span>
                     <span className="text-sm font-bold text-white/40">sur {data.pagination.last_visible_page}</span>
                  </div>
                  <button
                    onClick={() => handlePageChange(page + 1)}
                    disabled={!data?.pagination?.has_next_page}
                    className="p-3 bg-white/5 border border-white/5 disabled:opacity-30 rounded-full hover:bg-white/10 transition-colors"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              )}
              
              {data?.data?.length === 0 && (
                <div className="text-center py-20 opacity-40 italic">
                  Aucun animé trouvé pour cette recherche :(
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchPage;
