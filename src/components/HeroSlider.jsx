import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { jikanApi } from '../api/jikan';
import { anilistApi } from '../api/anilist';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, EffectFade } from 'swiper/modules';
import { Play, Plus, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { translateText, translate } from '../utils/translate';
import { useFavorites } from '../context/FavoritesContext';

import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';

const HeroSlide = ({ anime }) => {
  const { toggleFavorite, isFavorite } = useFavorites();
  
  const { data: aniData } = useQuery({
    queryKey: ['anilist-banner', anime.mal_id],
    queryFn: () => anilistApi.getBanner(anime.title),
    staleTime: 1000 * 60 * 60 * 24,
  });

  const { data: translatedSynopsis, isLoading: isTranslating } = useQuery({
    queryKey: ['translate-synopsis', anime.mal_id, anime.synopsis],
    queryFn: () => translateText(anime.synopsis),
    enabled: !!anime.synopsis,
    staleTime: 1000 * 60 * 60 * 24,
  });

  const bannerUrl = aniData?.bannerImage || aniData?.coverImage?.extraLarge || anime.images.webp.large_image_url;
  const isPoster = !aniData?.bannerImage && (aniData?.coverImage?.extraLarge || anime.images.webp.large_image_url);

  return (
    <div className="relative h-full w-full group overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-dark via-dark/40 to-transparent z-10"></div>
      <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-dark via-dark/20 to-transparent z-[15]"></div>
      
      <img
        src={bannerUrl}
        alt={anime.title}
        className={`w-full h-full object-cover ${isPoster ? 'object-[center_25%]' : 'object-center'} group-hover:scale-105 transition-transform duration-[10s] ease-out brightness-75`}
      />
      
      <div className="absolute inset-0 z-20 container mx-auto px-4 md:px-8 flex flex-col justify-center items-start pt-20">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-2xl px-4"
        >
          <div className="flex items-center gap-3 mb-4">
            <span className="bg-primary px-3 py-1 rounded text-xs font-black uppercase tracking-widest flex items-center gap-1.5 shadow-2xl">
              EN TENDANCE
            </span>
          </div>
          
          <h1 className="text-4xl md:text-8xl font-black text-white mb-6 leading-none tracking-tighter drop-shadow-2xl italic uppercase">
            {anime.title_english || anime.title}
          </h1>
          
          <p className="text-white/60 text-base md:text-xl mb-10 line-clamp-3 md:line-clamp-4 max-w-xl italic font-medium leading-[1.6]">
            {isTranslating ? "Préparation de l'aperçu..." : (translatedSynopsis || anime.synopsis)}
          </p>
          
          <div className="flex flex-wrap items-center gap-6">
            <Link
              to={`/player/${anime.mal_id}/1`}
              className="bg-white text-black flex items-center gap-4 px-12 py-4 rounded font-black uppercase hover:scale-105 active:scale-95 transition-all shadow-2xl hover:bg-white/80 transition-all text-xl"
            >
              <Play fill="black" size={24} /> Lecture
            </Link>
            <button 
              onClick={() => toggleFavorite({ ...anime, id: anime.mal_id, type: 'anime' })}
              className={`p-4 rounded-full transition-all borderActive active:scale-90 border-2 ${isFavorite(anime.mal_id) ? 'bg-primary border-primary text-white shadow-primary/40 shadow-2xl' : 'bg-transparent border-white/50 text-white hover:border-white hover:bg-white/5'}`}
            >
              {isFavorite(anime.mal_id) ? <Check size={32} /> : <Plus size={32} />}
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

const HeroSlider = () => {
  const { data: trending, isLoading } = useQuery({
    queryKey: ['trending-hero'],
    queryFn: () => jikanApi.getTopAnime('airing', 1),
  });

  if (isLoading) return <div className="h-[75vh] w-full bg-[#141414] animate-pulse"></div>;

  return (
    <div className="relative h-[85vh] w-full mb-12 shadow-[0_30px_60px_rgba(0,0,0,0.8)]">
      <Swiper
        modules={[Autoplay, Pagination, EffectFade]}
        effect="fade"
        autoplay={{ delay: 6000 }}
        pagination={{ clickable: true, dynamicBullets: true }}
        className="h-full w-full"
      >
        {trending?.data?.slice(0, 5).map((anime) => (
          <SwiperSlide key={anime.mal_id}>
            <HeroSlide anime={anime} />
          </SwiperSlide>
        ))}
      </Swiper>
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-dark to-transparent z-[25] transition-all" />
    </div>
  );
};

export default HeroSlider;
