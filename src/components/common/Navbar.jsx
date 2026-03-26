import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, Play, Heart, User, Menu, X, ChevronRight } from 'lucide-react';
import { jikanApi } from '../../api/jikan';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { useFavorites } from '../../context/FavoritesContext';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { favorites } = useFavorites();
  const navigate = useNavigate();
  const location = useLocation();
  const searchRef = useRef(null);

  const { data: searchResults, isLoading } = useQuery({
    queryKey: ['anime-suggestions', searchQuery],
    queryFn: () => jikanApi.searchAnime(searchQuery),
    enabled: searchQuery.length > 2,
    staleTime: 1000 * 60 * 60,
  });

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 0);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setShowSuggestions(false);
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const navLinks = [
    { name: 'Accueil', path: '/' },
    { name: 'Scans Manga', path: '/manga/11061' },
    { name: 'Ma Liste', path: '/favorites' },
  ];

  return (
    <nav className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-500 ${isScrolled || isMobileMenuOpen ? 'bg-dark/95 backdrop-blur-2xl shadow-2xl py-3 border-b border-white/5' : 'bg-transparent py-5'}`}>
      <div className="container mx-auto px-4 md:px-12 flex items-center justify-between">
        <div className="flex items-center gap-10">
          <Link to="/" className="text-primary font-black text-2xl md:text-3xl tracking-tighter flex items-center gap-2 drop-shadow-2xl">
            <Play className="fill-primary" size={28} />
            <span className="hidden xs:block uppercase italic">NETANIME</span>
          </Link>
          
          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map(link => (
              <Link key={link.path} to={link.path} className={`text-sm font-black uppercase tracking-widest transition-all hover:text-white ${location.pathname === link.path ? 'text-primary' : 'text-white/60'}`}>
                {link.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3 md:gap-6 flex-1 max-w-xl mx-4 md:mx-10 justify-end">
          <div className="relative w-full max-w-[40px] sm:max-w-xs md:max-w-md group" ref={searchRef}>
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                placeholder="Rechercher..."
                value={searchQuery}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white/5 border border-white/10 group-focus-within:border-primary/50 text-white rounded-full pl-10 pr-4 py-2 text-sm outline-none transition-all duration-300 placeholder:text-white/20 hidden sm:block"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 group-focus-within:text-primary transition-colors cursor-pointer" size={18} onClick={() => !window.matchMedia('(min-width: 640px)').matches && navigate('/search')} />
            </form>

            <AnimatePresence>
              {showSuggestions && searchQuery.length > 2 && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 15 }}
                  className="absolute top-full left-0 right-0 mt-4 bg-[#141414] border border-white/10 rounded-2xl overflow-hidden shadow-[0_30px_60px_rgba(0,0,0,0.8)] z-[200] hidden sm:block"
                >
                  <div className="max-h-96 overflow-y-auto py-2">
                    {isLoading ? (
                      <div className="p-10 text-center text-white/30 text-xs font-black uppercase tracking-widest animate-pulse">Synchronisation...</div>
                    ) : searchResults?.data?.length > 0 ? (
                      searchResults.data.slice(0, 6).map((anime) => (
                        <Link key={anime.mal_id} to={`/anime/${anime.mal_id}`} onClick={() => setShowSuggestions(false)} className="flex items-center gap-4 p-4 hover:bg-white/5 transition-all group border-b border-white/5 last:border-none">
                          <img src={anime.images.jpg.small_image_url} className="w-10 h-14 object-cover rounded shadow-lg" alt="A" />
                          <div className="flex-1 overflow-hidden">
                            <h4 className="text-sm font-black truncate text-white group-hover:text-primary transition-colors italic">{anime.title}</h4>
                            <p className="text-[10px] text-white/40 uppercase font-bold tracking-tight">{anime.genres?.[0]?.name || 'Animé'}</p>
                          </div>
                        </Link>
                      ))
                    ) : (
                      <div className="p-10 text-center text-white/30 text-sm italic font-medium">Pas de résultats</div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-3 md:gap-5">
            <Link to="/favorites" className="relative p-2 text-white/60 hover:text-primary transition-all active:scale-90">
               <Heart size={24} className={favorites.length > 0 ? "fill-primary text-primary" : ""} />
               {favorites.length > 0 && <span className="absolute -top-1 -right-1 bg-primary text-white text-[8px] font-black w-4 h-4 rounded-full flex items-center justify-center animate-bounce">{favorites.length}</span>}
            </Link>
            
            <div className="hidden xs:flex w-10 h-10 rounded-full bg-white/5 border border-white/10 items-center justify-center text-primary cursor-pointer hover:bg-white/10 transition-all shadow-xl">
               <User size={20} />
            </div>

            {/* Mobile Menu Trigger */}
            <button 
               onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
               className="lg:hidden p-2 text-white/80 hover:text-white transition-all active:scale-90"
            >
               {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
         {isMobileMenuOpen && (
            <motion.div
               initial={{ x: '100%' }}
               animate={{ x: 0 }}
               exit={{ x: '100%' }}
               transition={{ type: 'spring', damping: 25, stiffness: 200 }}
               className="fixed top-[60px] right-0 bottom-0 w-full xs:w-[320px] bg-dark-light/95 backdrop-blur-3xl z-[90] lg:hidden flex flex-col p-8 border-l border-white/10 shadow-[-20px_0_50px_rgba(0,0,0,0.5)]"
            >
               <div className="flex flex-col gap-8 mt-10">
                  {navLinks.map((link, idx) => (
                     <motion.div
                        key={link.path}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                     >
                        <Link 
                           to={link.path} 
                           className={`text-2xl font-black uppercase tracking-tighter italic flex items-center justify-between group ${location.pathname === link.path ? 'text-primary' : 'text-white'}`}
                        >
                           {link.name}
                           <ChevronRight className="opacity-0 group-hover:opacity-100 transition-all text-primary" />
                        </Link>
                     </motion.div>
                  ))}
               </div>

               <div className="mt-auto space-y-6">
                  <div className="h-px bg-white/10 shadow-lg" />
                  <div className="flex items-center gap-4">
                     <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                        <User size={24} />
                     </div>
                     <div>
                        <h4 className="text-white font-black uppercase text-sm">Mon Profil</h4>
                        <p className="text-white/40 text-[10px] uppercase font-bold tracking-widest">Connecté</p>
                     </div>
                  </div>
                  <p className="text-[10px] text-white/20 font-black uppercase tracking-[0.4em] text-center pt-10">© 2026 NETANIME PREMIUM</p>
               </div>
            </motion.div>
         )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
