import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, Play, Plus, ThumbsUp, ChevronDown, Check, Volume2, Info } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { tmdbApi } from '../../api/tmdb';
import { useFavorites } from '../../context/FavoritesContext';

const MediaModal = ({ id, type, isOpen, onClose }) => {
  const [activeSeason, setActiveSeason] = useState(1);
  const { toggleFavorite, isFavorite } = useFavorites();

  const { data: details, isLoading } = useQuery({
    queryKey: ['media-details', type, id],
    queryFn: () => tmdbApi.getDetails(type, id),
    enabled: isOpen && !!id
  });

  const { data: episodes, isLoading: isLoadingEpisodes } = useQuery({
    queryKey: ['media-episodes', id, activeSeason],
    queryFn: () => tmdbApi.getEpisodes(id, activeSeason),
    enabled: isOpen && type === 'tv' && !!id
  });

  useEffect(() => { if (isOpen) setActiveSeason(1); }, [isOpen, id]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      document.body.style.paddingRight = 'var(--scrollbar-width, 8px)';
    } else {
      document.body.style.overflow = 'unset';
      document.body.style.paddingRight = '0';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[1000] overflow-y-auto bg-black/80 backdrop-blur-[2px] transition-all duration-300">
        <div onClick={onClose} className="fixed inset-0 z-0 bg-transparent" />
        
        <div className="relative min-h-screen py-8 px-4 md:px-12 flex justify-center items-start pointer-events-none">
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 50 }}
            className="relative w-full max-w-5xl bg-[#181818] rounded-xl shadow-[0_50px_100px_rgba(0,0,0,1)] z-10 pointer-events-auto overflow-hidden border border-white/5"
          >
            {/* Close Button */}
            <button 
              onClick={onClose}
              className="absolute top-6 right-6 z-[100] p-3 rounded-full bg-[#181818] text-white hover:bg-white/20 transition-all shadow-2xl border border-white/10"
            >
              <X size={24} />
            </button>

            {/* Hero Section */}
            <div className="relative aspect-video w-full h-[350px] md:h-[550px]">
              <img 
                src={details?.poster_path} 
                className="w-full h-full object-cover object-top" 
                alt="Banner" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#181818] via-[#181818]/30 to-transparent"></div>
              <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#181818] to-transparent"></div>
              
              <div className="absolute bottom-12 left-8 md:left-14 z-20">
                 <h2 className="text-white text-4xl md:text-7xl font-black uppercase italic drop-shadow-[0_10px_10px_rgba(0,0,0,0.8)] mb-10 tracking-tighter max-w-4xl leading-tight">
                   {details?.title || details?.name}
                 </h2>
                 <div className="flex items-center gap-4">
                    <button className="bg-white text-black px-10 py-3 rounded-md font-black text-xl flex items-center gap-3 hover:bg-white/80 transition-all hover:scale-105 active:scale-95 shadow-xl">
                       <Play size={24} fill="black" /> Lecture
                    </button>
                    <button 
                       onClick={() => toggleFavorite({ 
                         id, 
                         title: details?.title || details?.name, 
                         image: details?.poster_path, 
                         year: details?.year || details?.release_date,
                         type 
                       })}
                       className={`flex items-center justify-center p-3.5 rounded-full border-2 transition-all hover:scale-110 active:scale-90 bg-black/40 ${isFavorite(id) ? 'bg-primary border-primary text-white shadow-primary/40' : 'border-white/50 text-white hover:border-white'}`}
                    >
                       {isFavorite(id) ? <Check size={28} /> : <Plus size={28} />}
                    </button>
                    <button className="flex items-center justify-center p-3.5 rounded-full border-2 border-white/50 text-white hover:border-white bg-black/40 transition-all hover:scale-110 active:scale-90">
                       <ThumbsUp size={28} />
                    </button>
                    
                    <button className="ml-auto flex items-center justify-center p-3.5 rounded-full border border-white/20 text-white/60 hover:text-white transition-all hidden md:flex">
                       <Volume2 size={24} />
                    </button>
                 </div>
              </div>
            </div>

            {/* Content Section */}
            <div className="px-8 md:px-14 pb-14 bg-[#181818]">
               <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-12 pt-8">
                  
                  {/* Left Column: Metadata & Synopsis */}
                  <div className="space-y-8">
                     <div className="flex flex-wrap items-center gap-4 font-bold text-lg">
                        <span className="text-[#46d369]">Match à {Math.floor(Math.random() * 10 + 90)}%</span>
                        <span className="text-white/40">{details?.release_date || details?.year}</span>
                        {type === 'tv' && <span className="text-white/40">{details?.totalSeasons} Saisons</span>}
                        <span className="border border-white/30 px-2 py-0.5 rounded text-[10px] text-white/50 tracking-wider">HD 4K</span>
                        <div className="flex items-center gap-1.5 text-primary bg-primary/10 px-2 py-0.5 rounded text-xs select-none">
                           <Star size={14} fill="currentColor" /> {details?.imdbRating}
                        </div>
                     </div>

                     <p className="text-white text-lg md:text-xl leading-relaxed max-w-3xl font-medium">
                        {details?.overview}
                     </p>
                  </div>

                  {/* Right Column: Mini Metadata */}
                  <div className="space-y-8 text-sm pt-2">
                     <div className="group">
                        <p className="text-white/40 leading-relaxed">
                           <span className="text-white/20 uppercase font-black text-[10px] tracking-widest block mb-1">Distribution :</span>
                           <span className="text-white group-hover:text-primary transition-colors cursor-pointer">{details?.cast.join(', ')}</span>
                        </p>
                     </div>
                     <div className="group">
                        <p className="text-white/40 leading-relaxed">
                           <span className="text-white/20 uppercase font-black text-[10px] tracking-widest block mb-1">Genres :</span>
                           <span className="text-white group-hover:text-primary transition-colors cursor-pointer">{details?.genres.join(', ')}</span>
                        </p>
                     </div>
                     <div className="group">
                        <p className="text-white/40 leading-relaxed">
                           <span className="text-white/20 uppercase font-black text-[10px] tracking-widest block mb-1">Ce titre est :</span>
                           <span className="text-white uppercase italic tracking-tighter">Passionnant, Saisissant</span>
                        </p>
                     </div>
                  </div>
               </div>

               {/* TV Episodes Section */}
               {type === 'tv' && (
                 <div className="mt-16 pt-10 border-t border-white/5">
                    <div className="flex items-center justify-between mb-10">
                       <h3 className="text-white text-3xl font-black uppercase italic tracking-tight">Épisodes</h3>
                       <div className="relative">
                           <select 
                              value={activeSeason} 
                              onChange={(e) => setActiveSeason(Number(e.target.value))}
                              className="bg-[#242424] text-white px-8 py-3 rounded-md font-black border border-white/10 outline-none appearance-none cursor-pointer pr-12 hover:bg-[#333] transition-all"
                            >
                              {[...Array(Number(details?.totalSeasons || 1))].map((_, i) => (
                                 <option key={i+1} value={i+1}>Saison {i+1}</option>
                              ))}
                           </select>
                           <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-white/60 pointer-events-none" size={20} />
                       </div>
                    </div>

                    <div className="space-y-4">
                       {episodes?.map((ep, idx) => (
                          <div key={idx} className="flex gap-6 p-6 rounded-lg transition-all group cursor-pointer border-b border-white/5 last:border-none items-center hover:bg-white/5">
                             <div className="flex-none flex items-center justify-center text-white/30 font-black italic text-2xl w-8 group-hover:text-white transition-colors">{idx + 1}</div>
                             <div className="w-40 md:w-52 aspect-video rounded-md overflow-hidden bg-black/40 flex-none relative shadow-xl">
                                <img src={details?.poster_path} className="w-full h-full object-cover grayscale-[40%] group-hover:grayscale-0 transition-all opacity-80" alt="EP" />
                                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Play size={24} fill="white" className="text-white" />
                                </div>
                             </div>
                             <div className="flex-1">
                                <div className="flex justify-between items-center mb-1">
                                   <h4 className="text-white text-lg font-black italic group-hover:text-primary transition-colors uppercase tracking-tight">{ep.Title}</h4>
                                   <span className="text-white/40 text-[13px] font-black">{ep.Runtime}</span>
                                </div>
                                <p className="text-white/40 text-[14px] line-clamp-2 md:line-clamp-3 leading-snug">
                                   L'intrigue s'intensifie dans cet épisode crucial dirigé par {details?.director}. Sortie originale le {ep.Released}.
                                </p>
                             </div>
                          </div>
                        ))}
                    </div>
                 </div>
               )}

               {/* Footer / Info about NetAnime */}
               <div className="mt-24 pt-10 border-t border-white/5 text-white/20 text-[10px] font-black uppercase tracking-[0.4em] text-center italic">
                  Découvrez plus de titres sur netanime • source certifiée : omdb premium
               </div>
            </div>
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
};

export default MediaModal;
