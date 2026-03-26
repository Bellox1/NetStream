import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { jikanApi } from '../../api/jikan';
import AnimeCard from './AnimeCard';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Mousewheel, FreeMode } from 'swiper/modules';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

// Import Swiper styles
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

const CategorySection = ({ title, genreId, fetchFn, type = 'anime' }) => {
  const { data, isLoading, error } = useQuery({
    queryKey: [title, genreId, type],
    queryFn: () => genreId ? jikanApi.getAnimeByCategory(genreId, 15) : fetchFn(),
    staleTime: 1000 * 60 * 60, // 1 hour cache
  });

  const processedAnimes = React.useMemo(() => {
    if (!data?.data) return [];
    return Array.from(new Map(data.data.map(item => [item.mal_id, item])).values());
  }, [data]);

  if (error) return null;

  return (
    <section className="my-12 px-4 md:px-8">
      <div className="flex items-center justify-between mb-6 group">
        <h2 className="text-2xl font-black text-white/95 uppercase tracking-tighter flex items-center gap-2 group-hover:text-primary transition-colors">
          <span className="w-1.5 h-8 bg-primary rounded-full hidden md:block"></span>
          {title}
        </h2>
        <Link 
          to={genreId ? `/search?genres=${genreId}` : `/search?category=${title.toLowerCase()}`} 
          className="text-sm font-bold text-white/40 hover:text-primary transition-colors flex items-center gap-1 group"
        >
          Voir plus <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {isLoading ? (
        <div className="flex gap-4 overflow-hidden">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="min-w-[160px] md:min-w-[220px] aspect-[2/3] bg-white/5 rounded-xl animate-pulse"></div>
          ))}
        </div>
      ) : (
        <Swiper
          modules={[Navigation, Pagination, Mousewheel, FreeMode]}
          spaceBetween={16}
          slidesPerView="auto"
          freeMode={true}
          mousewheel={{ forceToAxis: true }}
          className="anime-swiper !overflow-visible"
        >
          {processedAnimes.map((anime, index) => (
            <SwiperSlide key={anime.mal_id} className="!w-[160px] md:!w-[220px]">
              <AnimeCard anime={anime} index={index} />
            </SwiperSlide>
          ))}
        </Swiper>
      )}
    </section>
  );
};

export default CategorySection;
