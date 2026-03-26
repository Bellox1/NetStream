import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { jikanApi } from '../api/jikan';
import { Play, Star, Clock, Calendar, Hash, Tag, ChevronRight, MessageSquare, Plus, Share2, List } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { translate, translateText } from '../utils/translate';

const SeasonEpisodeItem = ({ ep, id, currentType, translate }) => {
  const { data: translatedTitle } = useQuery({
    queryKey: ['translate-ep-title', ep.mal_id, ep.title, id],
    queryFn: () => translateText(ep.title),
    enabled: !!ep.title,
    staleTime: 1000 * 60 * 60 * 24,
  });

  return (
    <Link
      to={`/player/${id}/${ep.mal_id}`}
      className="group flex items-center gap-4 bg-dark-light/50 hover:bg-white/5 p-4 rounded-xl border border-white/5 transition-all active:scale-95 group"
    >
      <div className="w-12 h-12 rounded-lg bg-black/40 flex items-center justify-center font-black text-primary group-hover:bg-primary group-hover:text-white transition-colors">
        {ep.mal_id}
      </div>
      <div className="flex-1 overflow-hidden">
        <h4 className="font-bold text-sm truncate text-white/90 group-hover:text-primary">
          {translatedTitle || ep.title || `Épisode ${ep.mal_id}`}
        </h4>
        <div className="flex items-center gap-2 mt-1">
           <span className="text-[10px] font-black text-white/20 uppercase tracking-tighter">HD • {translate(currentType, 'type')} • VF/VOSTFR</span>
        </div>
      </div>
      <Play size={16} className="text-white/20 group-hover:text-primary transition-colors opacity-0 group-hover:opacity-100" fill="currentColor" />
    </Link>
  );
};

const SeasonEpisodes = ({ id, currentType, translate, seasonName }) => {
  const { data: episodes, isLoading } = useQuery({
    queryKey: ['anime-episodes-seasonal', id],
    queryFn: async () => {
      let allEpisodes = [];
      let page = 1;
      let hasNextPage = true;

      // Jikan can handle small paginated fetches, but we'll fetch at least 2 pages for long series
      while (hasNextPage && page <= 3) {
        const res = await jikanApi.getAnimeEpisodes(id, page);
        allEpisodes = [...allEpisodes, ...(res.data || [])];
        hasNextPage = res.pagination?.has_next_page && allEpisodes.length < 500;
        page++;
        if (hasNextPage) await new Promise(r => setTimeout(r, 500)); // prevent rate limit
      }
      return allEpisodes;
    },
    enabled: !!id,
  });

  if (isLoading) return <div className="py-20 text-center animate-pulse text-white/20 font-black uppercase tracking-widest">Extraction des épisodes du serveur...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
         <h3 className="text-sm font-black text-primary uppercase tracking-[0.2em]">Listing : {seasonName}</h3>
         <span className="text-[10px] bg-white/5 px-2 py-1 rounded text-white/40 font-bold uppercase">{episodes?.length || 0} Épisodes</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {episodes?.length > 0 ? episodes.map((ep) => (
          <SeasonEpisodeItem key={ep.mal_id} ep={ep} id={id} currentType={currentType} translate={translate} />
        )) : (
           <div className="col-span-full py-20 text-center bg-white/5 rounded-3xl border border-dashed border-white/10">
              <p className="text-white/40 font-black uppercase tracking-widest italic">Aucun épisode répertorié pour cette saison.</p>
           </div>
        )}
      </div>
    </div>
  );
};

const AnimeDetails = () => {
  const { id: initialId } = useParams();
  const [selectedSeasonId, setSelectedSeasonId] = useState(initialId);
  const [selectedSeasonName, setSelectedSeasonName] = useState('Chargement...');

  useEffect(() => {
    setSelectedSeasonId(initialId);
  }, [initialId]);

  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');

  const { data: anime, isLoading, isError } = useQuery({
    queryKey: ['anime-details', initialId],
    queryFn: () => jikanApi.getAnimeDetails(initialId),
  });

  useEffect(() => {
    if (anime && selectedSeasonId === initialId) {
      setSelectedSeasonName(anime.title_english || anime.title);
    }
  }, [anime, selectedSeasonId, initialId]);

  const { data: translatedSynopsis, isLoading: isTranslating } = useQuery({
    queryKey: ['translate-synopsis', initialId, anime?.synopsis],
    queryFn: () => translateText(anime.synopsis),
    enabled: !!anime?.synopsis,
    staleTime: 1000 * 60 * 60 * 24, // 24h
  });

  const { data: relations } = useQuery({
    queryKey: ['anime-relations', initialId],
    queryFn: () => jikanApi.getAnimeRelations(initialId),
    enabled: !!anime,
  });

  if (isLoading) return <div className="min-h-screen bg-dark pt-32 text-center text-white/40 font-black uppercase tracking-widest animate-pulse">Synchronisation des données...</div>;
  if (isError || !anime) return <div className="min-h-screen bg-dark pt-32 text-center text-white/40">Erreur lors de la récupération des données.</div>;

  return (
    <div className="pb-20">
      {/* Hero Header */}
      <div className="relative h-[50vh] min-h-[400px] w-full mt-[-64px]">
        <div className="absolute inset-0 bg-gradient-to-t from-dark via-dark/40 to-transparent z-10"></div>
        <img
          src={anime.images.webp.large_image_url}
          alt={anime.title}
          className="w-full h-full object-cover sm:object-[center_20%] opacity-40 blur-sm brightness-50"
        />
        <div className="absolute bottom-0 left-0 right-0 z-20 px-4 md:px-12 pb-12">
           <div className="container mx-auto flex flex-col md:flex-row gap-8 items-end">
              <motion.img 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                src={anime.images.webp.large_image_url} 
                className="w-48 md:w-64 aspect-[2/3] object-cover rounded-2xl shadow-2xl border-4 border-white/5 relative z-30 mb-[-60px] hidden md:block"
                alt="Anime Cover"
              />
              <div className="flex-1 pb-4">
                 <div className="flex items-center gap-3 mb-4">
                    <span className="bg-primary/20 text-primary border border-primary/30 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest">{translate(anime.type, 'type')}</span>
                    <span className="text-white/60 font-bold text-xs bg-white/5 border border-white/10 px-2 py-0.5 rounded uppercase tracking-tighter">Statut: {translate(anime.status, 'status')}</span>
                 </div>
                 <h1 className="text-3xl md:text-5xl font-black text-white mb-4 leading-tight drop-shadow-lg">{anime.title}</h1>
                 <div className="flex flex-wrap items-center gap-6 text-sm font-bold text-white/60">
                    <div className="flex items-center gap-1.5 text-yellow-500">
                       <Star size={18} fill="currentColor" />
                       <span className="text-white text-lg">{anime.score || 'N/A'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                       <Clock size={16} />
                       <span>{anime.duration}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                       <Calendar size={16} />
                       <span>{anime.aired.string}</span>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-12 pt-16 md:pt-24 grid grid-cols-1 lg:grid-cols-4 gap-12">
        <div className="lg:col-span-3">
           <div className="flex items-center gap-8 mb-8 border-b border-white/5 overflow-x-auto whitespace-nowrap hide-scrollbar">
              <button 
                onClick={() => setActiveTab('overview')}
                className={`pb-4 text-sm font-black uppercase tracking-widest transition-all ${activeTab === 'overview' ? 'text-primary border-b-2 border-primary' : 'text-white/40 hover:text-white'}`}
              >
                Vue d'ensemble
              </button>
              <button 
                onClick={() => setActiveTab('episodes')}
                className={`pb-4 text-sm font-black uppercase tracking-widest transition-all ${activeTab === 'episodes' ? 'text-primary border-b-2 border-primary' : 'text-white/40 hover:text-white'}`}
              >
                Épisodes ({anime.episodes || '?'})
              </button>
           </div>

           <AnimatePresence mode="wait">
              {activeTab === 'overview' && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-12"
                >
                   <section>
                       <h3 className="text-xl font-black text-white uppercase mb-4 text-primary">Synopsis</h3>
                       <div className="text-gray-200 leading-relaxed text-lg bg-dark-light/40 border border-white/5 p-8 rounded-3xl shadow-2xl relative group overflow-hidden">
                          <div className="absolute top-0 left-0 w-1 h-full bg-primary opacity-20"></div>
                          {isTranslating ? (
                             <div className="flex flex-col gap-2 py-4">
                                <div className="h-4 bg-white/5 rounded w-full animate-pulse"></div>
                                <p className="text-[10px] font-black text-primary animate-pulse uppercase tracking-widest mt-4">Traduction NetAnime en cours...</p>
                             </div>
                          ) : (
                             <p className="fade-in italic">
                                {translatedSynopsis || anime.synopsis || "Aucun résumé disponible."}
                             </p>
                          )}
                       </div>
                    </section>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     {anime.trailer?.embed_url && (
                       <section>
                         <h3 className="text-xl font-black text-white uppercase mb-4">Trailer</h3>
                         <div className="aspect-video bg-dark-light border border-white/5 rounded-2xl overflow-hidden shadow-2xl">
                           <iframe
                             src={`${anime.trailer.embed_url}&autoplay=0`}
                             className="w-full h-full"
                             title="Trailer"
                             frameBorder="0"
                             allowFullScreen
                           ></iframe>
                         </div>
                       </section>
                     )}
                     <section>
                        <h3 className="text-xl font-black text-white uppercase mb-4">Genres</h3>
                        <div className="flex flex-wrap gap-2">
                           {anime.genres.map((genre) => (
                              <Link 
                                key={genre.mal_id} 
                                to={`/search?genres=${genre.mal_id}`}
                                className="bg-white/5 hover:bg-primary/20 border border-white/10 hover:border-primary/40 px-4 py-2 rounded-xl text-sm font-bold text-white/80 hover:text-white transition-all transform hover:-translate-y-1"
                              >
                                {translate(genre.name, 'genre')}
                              </Link>
                           ))}
                        </div>
                     </section>
                  </div>
                </motion.div>
              )}

              {activeTab === 'episodes' && (
                <motion.div
                  key="episodes"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-12"
                >
                  <div className="bg-dark-light/30 border border-white/5 p-8 rounded-3xl">
                     <h3 className="text-xl font-black text-white uppercase mb-8 flex items-center gap-3">
                        <List size={24} className="text-primary" /> Sélecteur de Saisons
                     </h3>
                     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        <button 
                           onClick={() => {
                              setSelectedSeasonId(initialId);
                              setSelectedSeasonName(anime.title_english || anime.title);
                           }}
                           className={`relative p-6 rounded-2xl border-2 transition-all flex flex-col items-start gap-2 shadow-xl ${selectedSeasonId === initialId ? 'bg-primary/20 border-primary shadow-primary/20' : 'bg-white/5 border-white/5 hover:border-white/20'}`}
                        >
                           <span className="text-[10px] font-black uppercase text-primary tracking-widest">Saison en cours</span>
                           <h4 className="font-bold text-white text-sm">{anime.title_english || anime.title}</h4>
                        </button>
                        {relations?.data?.filter(r => ['Prequel', 'Sequel', 'Alternative version', 'Alternative setting', 'Side story', 'Summary'].includes(r.relation)).map((rel, idx) => (
                           <button 
                              key={idx}
                              onClick={() => {
                                 setSelectedSeasonId(rel.entry[0].mal_id);
                                 setSelectedSeasonName(rel.entry[0].name);
                              }}
                              className={`relative p-6 rounded-2xl border-2 transition-all flex flex-col items-start gap-2 shadow-xl ${selectedSeasonId === rel.entry[0].mal_id ? 'bg-primary/20 border-primary shadow-primary/20' : 'bg-white/5 border-white/5 hover:border-white/20'}`}
                           >
                              <span className="text-[10px] font-black uppercase text-white/40 tracking-widest">{translate(rel.relation, 'relation')}</span>
                              <h4 className="font-bold text-white/80 text-sm line-clamp-1">{rel.entry[0].name}</h4>
                           </button>
                        ))}
                     </div>
                  </div>
                  <div className="space-y-6">
                     <SeasonEpisodes 
                        id={selectedSeasonId} 
                        currentType={anime.type} 
                        translate={translate} 
                        seasonName={selectedSeasonName || "Saison"}
                     />
                  </div>
                </motion.div>
              )}
           </AnimatePresence>
        </div>

        <div className="space-y-8">
           <div className="bg-dark-light/50 border border-white/5 rounded-2xl p-6">
              <h4 className="text-xs font-black uppercase text-white/40 mb-6 tracking-widest border-b border-white/5 pb-2">Informations</h4>
              <div className="space-y-4">
                 <div className="flex justify-between items-center text-sm">
                    <span className="text-white/40 font-bold uppercase tracking-tighter">Origine</span>
                    <span className="text-white font-black">{translate(anime.source, 'source')}</span>
                 </div>
                 <div className="flex justify-between items-center text-sm">
                    <span className="text-white/40 font-bold uppercase tracking-tighter">Saison</span>
                    <span className="text-white font-black uppercase">{translate(anime.season, 'season')} {anime.year}</span>
                 </div>
                 <div className="flex justify-between items-center text-sm">
                    <span className="text-white/40 font-bold uppercase tracking-tighter">Note</span>
                    <span className="text-white font-black text-right">{anime.rating}</span>
                 </div>
              </div>
              <div className="mt-8 space-y-3">
                 <button 
                  onClick={() => navigate(`/player/${initialId}/1`)}
                  className="w-full btn-primary flex items-center justify-center gap-2"
                 >
                    <Play size={18} fill="white" /> Regarder
                 </button>
                 <button 
                    onClick={() => navigate(`/manga/${initialId}`)}
                    className="w-full bg-white/5 hover:bg-white/10 text-white font-bold py-2 rounded-md transition-all flex items-center justify-center gap-2 border border-white/5"
                 >
                    <List size={18} /> Lire les Scans
                 </button>
              </div>
           </div>

           <div className="grid grid-cols-2 gap-4">
              <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-xl text-center">
                 <p className="text-[10px] font-black uppercase text-blue-500 mb-1">Classement</p>
                 <p className="text-lg font-black text-white">#{anime.rank || 'N/A'}</p>
              </div>
              <div className="bg-primary/10 border border-primary/20 p-4 rounded-xl text-center">
                 <p className="text-[10px] font-black uppercase text-primary mb-1">Popularité</p>
                 <p className="text-lg font-black text-white">#{anime.popularity || 'N/A'}</p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default AnimeDetails;
