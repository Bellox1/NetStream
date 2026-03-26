import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { jikanApi } from '../api/jikan';
import axios from 'axios';
import { ChevronLeft, ChevronRight, Menu, ZoomIn, ZoomOut, List, Settings, Info, Play, Maximize2, Share2, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ScanPage = () => {
  const { id } = useParams();
  const [currentChapter, setCurrentChapter] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [isMenuOpen, setIsMenuOpen] = useState(true);
  const [readingMode, setReadingMode] = useState('vertical'); // vertical | horizontal

  // 1. Fetch Anime Info (to get the title for searching manga)
  const { data: anime, isLoading: isAnimeLoading } = useQuery({
    queryKey: ['anime-details', id],
    queryFn: () => jikanApi.getAnimeDetails(id),
  });

  // 2. Search on MangaDex for the real title
  const { data: mdManga, isLoading: isMdSearchLoading } = useQuery({
    queryKey: ['md-search', anime?.title],
    queryFn: async () => {
      // Try searching with multiple titles to find the best match
      const titles = [anime.title, anime.title_english, anime.title_japanese].filter(Boolean);
      for (const t of titles) {
        const searchRes = await axios.get(`https://api.mangadex.org/manga`, {
          params: { title: t, limit: 1, 'includes[]': ['cover_art'] }
        });
        if (searchRes.data.data.length > 0) return searchRes.data.data[0];
      }
      return null;
    },
    enabled: !!anime,
  });

  // 3. Fetch Chapters from MangaDex
  const { data: mdChapters } = useQuery({
    queryKey: ['md-chapters', mdManga?.id],
    queryFn: async () => {
      const res = await axios.get(`https://api.mangadex.org/manga/${mdManga.id}/feed`, {
        params: { limit: 100, order: { chapter: 'asc' } }
      });
      // Try to find French first, then English, then any
      const allChapters = res.data.data;
      const frChapters = allChapters.filter(c => c.attributes.translatedLanguage === 'fr');
      const enChapters = allChapters.filter(c => c.attributes.translatedLanguage === 'en');
      return frChapters.length > 0 ? frChapters : enChapters.length > 0 ? enChapters : allChapters;
    },
    enabled: !!mdManga,
  });

  // 4. Fetch actual pages for current chapter
  const currentChapterId = mdChapters?.[currentChapter - 1]?.id;
  const { data: mdPages, isLoading: isPagesLoading } = useQuery({
    queryKey: ['md-pages', currentChapterId],
    queryFn: async () => {
      const res = await axios.get(`https://api.mangadex.org/at-home/server/${currentChapterId}`);
      const { baseUrl, chapter } = res.data;
      return chapter.data.map(filename => `${baseUrl}/data/${chapter.hash}/${filename}`);
    },
    enabled: !!currentChapterId,
  });

  const nextChapter = () => setCurrentChapter(prev => prev + 1);
  const prevChapter = () => setCurrentChapter(prev => Math.max(1, prev - 1));

  if (isAnimeLoading) return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-8 text-center space-y-6">
      <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      <h3 className="text-white font-black uppercase text-xl tracking-tighter">Connexion au réseau de Scans...</h3>
    </div>
  );

  return (
    <div className="min-h-screen bg-black flex flex-col relative">
      {/* Top Header */}
      <motion.div 
        initial={{ y: -50 }}
        animate={{ y: isMenuOpen ? 0 : -100 }}
        className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-md border-b border-white/5 p-4 flex items-center justify-between transition-all"
      >
        <div className="flex items-center gap-4">
           <Link to={`/anime/${id}`} className="p-2 hover:bg-white/5 rounded-full transition-all text-white/40 hover:text-white">
              <ChevronLeft size={24} />
           </Link>
           <div>
              <h1 className="text-white font-black text-sm uppercase tracking-tighter truncate max-w-[200px] md:max-w-md">{anime?.title}</h1>
              <p className="text-[10px] font-black text-white/40 uppercase">Chapitre {currentChapter} • Page {currentPage}</p>
           </div>
        </div>

        <div className="flex items-center gap-4">
           <div className="hidden md:flex bg-dark-light border border-white/5 rounded-lg p-1">
              <button 
                onClick={() => setReadingMode('vertical')}
                className={`px-3 py-1 text-[10px] font-black uppercase rounded-md transition-all ${readingMode === 'vertical' ? 'bg-primary text-white shadow-lg' : 'text-white/40 hover:text-white'}`}
              >
                Vertical
              </button>
              <button 
                onClick={() => setReadingMode('horizontal')}
                className={`px-3 py-1 text-[10px] font-black uppercase rounded-md transition-all ${readingMode === 'horizontal' ? 'bg-primary text-white shadow-lg' : 'text-white/40 hover:text-white'}`}
              >
                Horizontal
              </button>
           </div>
           
           <div className="flex bg-dark-light border border-white/5 rounded-lg p-1">
              <button onClick={prevChapter} disabled={currentChapter === 1} className="p-2 disabled:opacity-30 hover:bg-white/5 rounded-md text-white/60 hover:text-white"><ChevronLeft size={16} /></button>
              <div className="px-4 flex items-center bg-black/20 rounded mx-1 text-xs font-black text-white">Ch. {currentChapter}</div>
              <button onClick={nextChapter} className="p-2 hover:bg-white/5 rounded-md text-white/60 hover:text-white"><ChevronRight size={16} /></button>
           </div>
           
           
        </div>
      </motion.div>

      {/* Reader Area */}
      <div 
        className="flex-1 mt-20 pb-20 overflow-x-hidden min-h-screen cursor-pointer"
        onClick={() => setIsMenuOpen(!isMenuOpen)}
      >
         <div className={`container mx-auto flex flex-col items-center select-none ${readingMode === 'vertical' ? 'max-w-4xl space-y-4 px-4' : 'w-full h-[80vh] px-0 overflow-hidden'}`}>
            
            {/* Header if vertical */}
            {readingMode === 'vertical' && (
              <div className="w-full bg-dark-light/30 border border-white/5 p-12 text-center rounded-3xl mb-12 backdrop-blur-3xl">
                 <h2 className="text-2xl font-black text-white uppercase tracking-tighter mb-2">{anime?.title}</h2>
                 <p className="text-primary font-black uppercase text-xs tracking-[0.3em]">Lecteur MangaDex Synchronisé • Chapitre {currentChapter}</p>
                 <div className="mt-8 flex justify-center gap-4 text-[10px] font-black uppercase text-white/40">
                    <span className="bg-white/5 px-2 py-1 rounded">MangaDex ID: {mdManga?.id?.slice(0,8)}...</span>
                    <span className="bg-primary/20 text-primary px-2 py-1 rounded">Mode Haute Qualité</span>
                 </div>
              </div>
            )}

            <AnimatePresence mode="wait">
               {isPagesLoading ? (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-40 text-center">
                     <div className="w-12 h-12 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                     <p className="text-white/40 font-black uppercase text-[10px] tracking-widest">Récupération des planches HD en cours...</p>
                  </motion.div>
               ) : !mdPages || mdPages.length === 0 ? (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-40 text-center px-8 border border-dashed border-white/10 rounded-3xl bg-white/5 max-w-lg mx-auto">
                     <div className="mb-6 opacity-20"><Info size={48} className="mx-auto" /></div>
                     <h4 className="text-white font-black uppercase text-xl mb-4">Aucun Scan Détecté</h4>
                     <p className="text-white/40 text-xs font-bold leading-relaxed mb-8">
                        Nous n'avons pas pu synchroniser les planches de ce manga via le réseau MangaDex. Cela peut arriver pour les œuvres très récentes ou sous licence stricte.
                     </p>
                     <Link to={`/anime/${id}`} className="btn-primary inline-flex items-center gap-2 px-8 py-3 text-xs font-black uppercase tracking-widest">Retour à l'Anime</Link>
                  </motion.div>
               ) : readingMode === 'vertical' ? (

                  <div className="w-full space-y-0">
                     {mdPages?.map((url, i) => (
                        <motion.div 
                          key={i}
                          initial={{ opacity: 0 }}
                          whileInView={{ opacity: 1 }}
                          viewport={{ once: true }}
                          className="relative w-full bg-black flex items-center justify-center overflow-hidden"
                        >
                           <img 
                              src={url} 
                              alt={`Page ${i + 1}`}
                              className="w-full h-auto object-contain pointer-events-none"
                              loading="lazy"
                           />
                           <div className="absolute top-4 left-4 bg-black/40 backdrop-blur-md px-2 py-1 rounded text-[8px] font-black text-white/20">
                              PAGE {i + 1}
                           </div>
                        </motion.div>
                     ))}
                  </div>
               ) : (
                  <motion.div 
                     key={currentPage}
                     initial={{ opacity: 0, scale: 1 }}
                     animate={{ opacity: 1, scale: 1 }}
                     className="relative w-full h-full flex items-center justify-center p-4 bg-black/90"
                  >
                     <img 
                        src={mdPages?.[currentPage - 1]} 
                        className="h-full object-contain shadow-2xl rounded-sm"
                        alt="Manga Page"
                     />
                     <div className="absolute inset-y-0 left-0 w-20 flex items-center justify-center">
                        <button onClick={(e) => { e.stopPropagation(); setCurrentPage(prev => Math.max(1, prev - 1)) }} className="p-4 bg-black/40 text-white rounded-full hover:bg-primary transition-all opacity-0 hover:opacity-100"><ChevronLeft /></button>
                     </div>
                     <div className="absolute inset-y-0 right-0 w-20 flex items-center justify-center">
                        <button onClick={(e) => { e.stopPropagation(); setCurrentPage(prev => prev + 1) }} className="p-4 bg-black/40 text-white rounded-full hover:bg-primary transition-all opacity-0 hover:opacity-100"><ChevronRight /></button>
                     </div>
                  </motion.div>
               )}
            </AnimatePresence>
            
            {/* End of Chapter notice */}
            <div className="w-full p-20 text-center border-t border-white/5 mt-12 mb-20">
               <span className="text-primary font-black uppercase text-xs tracking-widest mb-4 block">Félicitations !</span>
               <h3 className="text-white font-black text-3xl uppercase tracking-tighter mb-8">Fin du Chapitre {currentChapter}</h3>
               <div className="flex flex-col md:flex-row justify-center items-center gap-4">
                  <button onClick={nextChapter} className="btn-primary flex items-center gap-2 px-12 py-4 text-sm font-black">CONTINUER AU CHAPITRE {currentChapter + 1} <ChevronRight size={18} /></button>
                  <Link to={`/anime/${id}`} className="px-12 py-4 bg-white/5 hover:bg-white/10 rounded-md font-bold text-white transition-all text-sm">Retour aux détails</Link>
               </div>
            </div>
         </div>
      </div>

      {/* Bottom Floating Control (Mobile focus) */}
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: isMenuOpen ? 1 : 0, y: isMenuOpen ? 0 : 50 }}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-dark-light/80 backdrop-blur-xl border border-white/10 px-6 py-2 rounded-full flex items-center gap-8 shadow-[0_15px_60px_-15px_rgba(0,0,0,0.5)]"
      >
         <button className="text-white/40 hover:text-primary transition-all p-2 rounded-full" title="Liste des chapitres"><List size={20} /></button>
         <div className="w-[1px] h-6 bg-white/10"></div>
         <button onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} className="text-white/40 hover:text-white transition-all"><ChevronLeft size={24} /></button>
         <span className="text-xs font-black text-white/80 min-w-[60px] text-center">PAGE {currentPage} / 24</span>
         <button onClick={() => setCurrentPage(prev => prev + 1)} className="text-white/40 hover:text-white transition-all"><ChevronRight size={24} /></button>
         <div className="w-[1px] h-6 bg-white/10"></div>
         <button className="text-white/40 hover:text-primary transition-all p-2 rounded-full" title="Plein écran"><Maximize2 size={18} /></button>
      </motion.div>
    </div>
  );
};

export default ScanPage;
