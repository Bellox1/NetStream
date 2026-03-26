import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Play, Heart, User, Film, Tv } from 'lucide-react';
import { jikanApi } from '../../api/jikan';
import { tmdbApi } from '../../api/tmdb';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { useFavorites } from '../../context/FavoritesContext';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const { favorites } = useFavorites();
  const navigate = useNavigate();
  const searchRef = useRef(null);

  // Parallel Search
  const { data: animeResults, isLoading: loadingAnime } = useQuery({
    queryKey: ['suggest-anime', searchQuery],
    queryFn: () => jikanApi.searchAnime(searchQuery),
    enabled: searchQuery.length > 2,
  });

  const { data: mediaResults, isLoading: loadingMedia } = useQuery({
    queryKey: ['suggest-media', searchQuery],
    queryFn: async () => {
      const movies = await tmdbApi.searchMovies(searchQuery);
      const series = await tmdbApi.searchSeries(searchQuery);
      return [...movies.slice(0, 3).map(m => ({ ...m, type: 'movie' })), ...series.slice(0, 3).map(s => ({ ...s, type: 'tv' }))];
    },
    enabled: searchQuery.length > 2,
  });

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 0);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const clickOutside = (e) => { if (searchRef.current && !searchRef.current.contains(e.target)) setShowSuggestions(false); };
    document.addEventListener('mousedown', clickOutside);
    return () => document.removeEventListener('mousedown', clickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setShowSuggestions(false);
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-black/90 backdrop-blur-xl py-3 shadow-[0_10px_30px_rgba(0,0,0,0.5)]' : 'bg-transparent py-6'}`}>
      <div className="container mx-auto px-4 md:px-12 flex items-center justify-between">
        <div className="flex items-center gap-10">
          <Link to="/" className="text-primary font-black text-3xl tracking-tighter flex items-center gap-3 drop-shadow-2xl">
            <Play className="fill-primary" size={32} />
            NETANIME
          </Link>
          <div className="hidden lg:flex items-center gap-8">
            <Link to="/" className="text-sm font-black uppercase tracking-widest text-white/60 hover:text-white transition-all hover:scale-105 active:scale-95">Accueil</Link>
            <Link to="/movies" className="text-sm font-black uppercase tracking-widest text-white/60 hover:text-white transition-all hover:scale-105 active:scale-95">Films</Link>
            <Link to="/series" className="text-sm font-black uppercase tracking-widest text-white/60 hover:text-white transition-all hover:scale-105 active:scale-95">Séries</Link>
            <Link to="/manga/11061" className="text-sm font-black uppercase tracking-widest text-white/60 hover:text-white transition-all hover:scale-105 active:scale-95">Scans</Link>
          </div>
        </div>

        <div className="flex items-center gap-6 flex-1 max-w-2xl mx-10">
          <div className="relative w-full hidden sm:block" ref={searchRef}>
            <form onSubmit={handleSearchSubmit} className="group">
              <input
                type="text"
                placeholder="Rechercher (Animé, Film, Série)..."
                value={searchQuery}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white/5 border border-white/10 group-focus-within:border-primary/50 group-focus-within:bg-white/10 text-white rounded-full pl-12 pr-6 py-2.5 outline-none transition-all duration-500 placeholder:text-white/30 text-sm font-medium"
              />
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-primary transition-colors" size={20} />
            </form>

            <AnimatePresence>
              {showSuggestions && searchQuery.length > 2 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
                  className="absolute top-full left-0 right-0 mt-4 bg-[#141414] border border-white/10 rounded-2xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.8)] backdrop-blur-3xl z-[100]"
                >
                  <div className="max-h-[70vh] overflow-y-auto scrollbar-hide py-4">
                     {/* Anime Section */}
                     {animeResults?.data?.length > 0 && (
                        <div className="mb-6">
                           <h4 className="px-6 py-2 text-[10px] font-black uppercase text-primary tracking-[0.3em]">Animés</h4>
                           {animeResults.data.slice(0, 3).map(anime => (
                              <Link key={anime.mal_id} to={`/anime/${anime.mal_id}`} onClick={() => setShowSuggestions(false)} className="flex items-center gap-4 px-6 py-3 hover:bg-white/5 transition-all group">
                                 <img src={anime.images.jpg.small_image_url} className="w-10 h-14 object-cover rounded shadow-lg" alt="A" />
                                 <div className="flex-1 overflow-hidden">
                                    <h5 className="text-white text-sm font-black truncate group-hover:text-primary transition-colors">{anime.title}</h5>
                                    <p className="text-white/40 text-[10px] uppercase font-bold tracking-tighter">Genre: {anime.genres?.[0]?.name || 'N/A'}</p>
                                 </div>
                              </Link>
                           ))}
                        </div>
                     )}

                     {/* Media Section (Movies/TV) */}
                     {mediaResults?.length > 0 && (
                        <div>
                           <h4 className="px-6 py-2 text-[10px] font-black uppercase text-[#46d369] tracking-[0.3em]">Films & Séries</h4>
                           {mediaResults.map(item => (
                              <div key={item.id} onClick={() => { setShowSuggestions(false); navigate(item.type === 'movie' ? '/movies' : '/series'); }} className="flex items-center gap-4 px-6 py-3 hover:bg-white/5 transition-all group cursor-pointer">
                                 <img src={item.poster_path} className="w-10 h-14 object-cover rounded shadow-lg" alt="M" />
                                 <div className="flex-1 overflow-hidden">
                                    <h5 className="text-white text-sm font-black truncate group-hover:text-primary transition-colors">{item.title}</h5>
                                    <p className="text-white/40 text-[10px] uppercase font-bold tracking-tighter flex items-center gap-2">
                                       {item.type === 'movie' ? <Film size={10} /> : <Tv size={10} />}
                                       {item.type === 'movie' ? 'Film' : 'Série'} • {item.year}
                                    </p>
                                 </div>
                              </div>
                           ))}
                        </div>
                     )}

                     {(loadingAnime || loadingMedia) && <div className="p-10 text-center text-white/20 font-black uppercase tracking-[0.5em] text-xs">Synchronisation...</div>}
                     {(!animeResults?.data?.length && !mediaResults?.length && !loadingAnime && !loadingMedia) && <div className="p-10 text-center text-white/20 font-black uppercase italic tracking-widest text-sm">Aucun résultat trouvé</div>}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-5">
            <button onClick={() => navigate('/favorites')} className="relative p-2 text-white/60 hover:text-primary transition-all active:scale-90">
               <Heart size={24} className={favorites.length > 0 ? "fill-primary text-primary" : ""} />
               {favorites.length > 0 && <span className="absolute -top-1 -right-1 bg-primary text-white text-[8px] font-black w-4 h-4 rounded-full flex items-center justify-center animate-bounce">{favorites.length}</span>}
            </button>
            <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-primary cursor-pointer hover:bg-white/10 transition-all border-2 border-transparent hover:border-primary/40 shadow-xl overflow-hidden">
               <User size={20} />
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
