import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { jikanApi } from '../api/jikan';
import { ChevronLeft, ChevronRight, List, Settings, Maximize, MessageSquare, Info, Star, Play, SkipForward } from 'lucide-react';
import { motion } from 'framer-motion';

const PlayerPage = () => {
  const { id, episode } = useParams();
  const navigate = useNavigate();
  const [selectedQuality, setSelectedQuality] = useState('1080p');
  const [selectedLanguage, setSelectedLanguage] = useState('VOSTFR');
  const [isChangingSource, setIsChangingSource] = useState(false);
  const epNum = parseInt(episode);

  const { data: anime, isLoading } = useQuery({
    queryKey: ['anime-details', id],
    queryFn: () => jikanApi.getAnimeDetails(id),
  });

  const { data: relations } = useQuery({
    queryKey: ['anime-relations', id],
    queryFn: () => jikanApi.getAnimeRelations(id),
    enabled: !!anime,
  });

  const { data: epsData } = useQuery({
    queryKey: ['anime-episodes', id],
    queryFn: () => jikanApi.getAnimeEpisodes(id),
    enabled: !!anime,
  });

  const nextEpisode = () => {
     if (anime && epNum < (anime.episodes || 999)) {
        setIsChangingSource(true);
        setTimeout(() => {
           navigate(`/player/${id}/${epNum + 1}`);
           setIsChangingSource(false);
        }, 800);
     }
  };

  const prevEpisode = () => {
     if (epNum > 1) {
        setIsChangingSource(true);
        setTimeout(() => {
           navigate(`/player/${id}/${epNum - 1}`);
           setIsChangingSource(false);
        }, 800);
     }
  };

  const handleLanguageChange = (lang) => {
     setIsChangingSource(true);
     setSelectedLanguage(lang);
     setTimeout(() => setIsChangingSource(false), 1000);
  };

  const handleQualityChange = (quality) => {
     setIsChangingSource(true);
     setSelectedQuality(quality);
     setTimeout(() => setIsChangingSource(false), 1000);
  };

  if (isLoading) return <div className="min-h-screen bg-dark flex items-center justify-center text-white/40">Initialisation du lecteur...</div>;

  return (
    <div className="min-h-screen bg-black pb-20">
      <div className="container mx-auto px-4 pt-8">
        {/* Breadcrumbs / Title */}
        <div className="flex items-center gap-4 mb-6">
           <Link to={`/anime/${id}`} className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition-colors text-white/60 hover:text-white">
              <ChevronLeft size={24} />
           </Link>
           <div>
              <h1 className="text-xl font-black text-white hover:text-primary transition-colors">
                 <Link to={`/anime/${id}`}>{anime?.title_english || anime?.title}</Link>
              </h1>
              <p className="text-sm font-bold text-white/40 uppercase tracking-widest">Épisode {episode} • {selectedLanguage} • {selectedQuality}</p>
           </div>
        </div>

        {/* Player Container */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
           <div className="lg:col-span-3 space-y-6">
              <div className="aspect-video bg-dark-light border border-white/5 rounded-2xl overflow-hidden shadow-2xl relative group">
                 {/* Video Placeholder / Actual Iframe */}
                  <div className="absolute inset-0 flex items-center justify-center bg-dark">
                    {isChangingSource ? (
                        <div className="flex flex-col items-center gap-4">
                           <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                           <p className="text-white/40 text-xs font-black uppercase tracking-widest">Initialisation de la source {selectedQuality}...</p>
                        </div>
                    ) : anime?.trailer?.embed_url ? (
                       <iframe
                          src={`${anime.trailer.embed_url}&autoplay=1&mute=0`}
                          className="w-full h-full"
                          title="Anime Player"
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                       ></iframe>
                    ) : (
                       <div className="text-center p-8">
                          <Play size={64} className="mx-auto text-primary mb-4 opacity-20" />
                          <p className="text-white/40 font-bold uppercase tracking-widest text-sm">Contenu Vidéo non disponible via API Jikan</p>
                          <p className="text-white/20 text-xs mt-2 italic max-w-xs mx-auto">
                             Note: Pour des raisons légales, cet aperçu utilise le trailer officiel. Les APIs MyAnimeList ne fournissent pas de liens de streaming direct.
                          </p>
                       </div>
                    )}
                 </div>
                 
                 {/* Player Overlay Controls (Mockup) */}
                 <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none p-6 flex flex-col justify-between">
                    <div className="flex justify-between items-center pointer-events-auto">
                       <span className="text-xs font-black bg-primary px-2 py-1 rounded">LIVE</span>
                       <div className="flex gap-4">
                          <Settings size={20} className="text-white/60 hover:text-white cursor-pointer" />
                          <Maximize size={20} className="text-white/60 hover:text-white cursor-pointer" />
                       </div>
                    </div>
                 </div>
              </div>

              {/* Episode Controls */}
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-dark-light/50 border border-white/5 rounded-2xl">
                 <div className="flex gap-2">
                    <button 
                       onClick={prevEpisode}
                       disabled={epNum <= 1}
                       className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/5 disabled:opacity-30 rounded-lg text-sm font-bold transition-all"
                    >
                       <ChevronLeft size={16} /> Précédent
                    </button>
                    <button 
                       onClick={nextEpisode}
                       disabled={epNum >= (anime?.episodes || 999)}
                       className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-opacity-80 border border-primary/20 rounded-lg text-sm font-bold transition-all"
                    >
                       Suivant <ChevronRight size={16} />
                    </button>
                 </div>

                 <div className="flex items-center gap-4">
                    <div className="flex bg-dark p-1 rounded-lg border border-white/5">
                       {['VOSTFR', 'VF'].map((lang) => (
                          <button
                             key={lang}
                             onClick={() => handleLanguageChange(lang)}
                             className={`px-4 py-1.5 rounded-md text-xs font-black uppercase transition-all ${selectedLanguage === lang ? 'bg-white/10 text-white' : 'text-white/30 hover:text-white'}`}
                          >
                             {lang}
                          </button>
                       ))}
                    </div>
                    <select 
                       value={selectedQuality}
                       onChange={(e) => handleQualityChange(e.target.value)}
                       className="bg-dark/80 border border-white/10 text-white text-xs font-black p-2.5 rounded-lg outline-none cursor-pointer hover:bg-white/5 transition-all"
                    >
                       <option key="1080p" value="1080p" className="bg-dark text-white">1080p FHD</option>
                       <option key="720p" value="720p" className="bg-dark text-white">720p HD</option>
                       <option key="480p" value="480p" className="bg-dark text-white">480p SD</option>
                    </select>
                 </div>
              </div>

              {/* Info Area */}
              <div className="p-8 bg-dark-light/30 border border-white/5 rounded-2xl">
                 <div className="flex items-start justify-between mb-6">
                    <div>
                       <h2 className="text-2xl font-black text-white mb-2">{anime?.title}</h2>
                       <div className="flex items-center gap-3 text-sm font-bold text-white/40">
                          <span className="flex items-center gap-1 text-primary"><Star size={14} fill="currentColor" /> {anime?.score}</span>
                          <span>{anime?.year}</span>
                          <span>{anime?.type}</span>
                          <span>{anime?.duration}</span>
                       </div>
                    </div>
                    <button className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-sm font-bold border border-white/10 transition-all">
                       <Info size={18} /> Détails
                    </button>
                 </div>
                 <p className="text-white/60 text-sm leading-relaxed line-clamp-2 italic">
                    {anime?.synopsis}
                 </p>
              </div>
           </div>

           {/* Sidebar: Episode List */}
           <aside className="space-y-6">
              <div className="bg-dark-light/50 border border-white/5 rounded-2xl overflow-hidden">
                 <div className="p-4 border-b border-white/5 flex items-center justify-between">
                    <h3 className="font-black text-sm uppercase tracking-widest flex items-center gap-2">
                       <List size={16} className="text-primary" /> Épisodes
                    </h3>
                    <span className="text-[10px] bg-white/5 border border-white/10 px-1.5 py-0.5 rounded opacity-60">1 - {anime?.episodes || '?'}</span>
                 </div>
                  <div className="max-h-[600px] overflow-y-auto scrollbar-hide py-2">
                     {/* Saison Selector in Sidebar */}
                     <div className="px-4 pb-4 flex flex-col gap-1.5 border-b border-white/5 mb-2">
                        <span className="text-[10px] font-black text-primary uppercase">Saison actuelle</span>
                        {relations?.data?.filter(r => r.relation === 'Prequel' || r.relation === 'Sequel').map((rel, idx) => (
                           <Link key={idx} to={`/player/${rel.entry[0].mal_id}/1`} className="text-[10px] text-white/40 hover:text-white transition-all italic italic uppercase font-black">
                              {rel.relation === 'Prequel' ? '← Saison Précédente' : '→ Saison Suivante'}
                           </Link>
                        ))}
                     </div>
                     
                     {epsData?.data?.length > 0 ? epsData.data.map((ep) => (
                        <Link
                           key={ep.mal_id}
                           to={`/player/${id}/${ep.mal_id}`}
                           className={`flex items-center gap-4 px-4 py-3 hover:bg-white/5 transition-all group ${epNum === ep.mal_id ? 'bg-primary/5 border-l-4 border-primary' : ''}`}
                        >
                           <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black transition-all ${epNum === ep.mal_id ? 'bg-primary text-white' : 'bg-dark text-white/40 group-hover:text-white'}`}>
                              {ep.mal_id}
                           </div>
                           <div className="flex-1 overflow-hidden">
                              <p className={`text-sm font-bold transition-all truncate ${epNum === ep.mal_id ? 'text-primary' : 'text-white/60 group-hover:text-white'}`}>{ep.title || `Épisode ${ep.mal_id}`}</p>
                              <p className="text-[10px] text-white/20 uppercase font-black">VOSTFR / VF</p>
                           </div>
                           {epNum === ep.mal_id && <div className="ml-auto w-1.5 h-1.5 bg-primary rounded-full animate-pulse"></div>}
                        </Link>
                     )) : (
                        <div className="py-8 text-center text-[10px] font-black text-white/20 uppercase italic italic tracking-widest leading-loose">
                           Aucun épisode supplémentaire <br/> répertorié via API.
                        </div>
                     )}
                  </div>
              </div>

              <div className="bg-primary/5 border border-primary/10 p-6 rounded-2xl">
                 <h4 className="text-sm font-black text-primary uppercase mb-2">Commentaires</h4>
                 <div className="flex flex-col gap-4 text-center py-4">
                    <MessageSquare size={32} className="mx-auto text-primary/20" />
                    <p className="text-xs text-white/40 font-bold uppercase">Connectez-vous pour voir les commentaires</p>
                    <button className="bg-primary text-white text-xs font-black py-2 rounded-lg hover:bg-opacity-90 transition-all">SE CONNECTER</button>
                 </div>
              </div>
           </aside>
        </div>
      </div>
    </div>
  );
};

export default PlayerPage;
