import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Play, TrendingUp } from 'lucide-react';
import { tmdbApi } from '../../api/tmdb';

const GlobalMixedGrid = () => {
  const { data: movies } = useQuery({ queryKey: ['global-movies'], queryFn: () => tmdbApi.getTrendingMovies() });
  const { data: tv } = useQuery({ queryKey: ['global-tv'], queryFn: () => tmdbApi.getTrendingTV() });

  const mixed = React.useMemo(() => {
    if (!movies || !tv) return movies || tv || [];
    const all = [];
    const maxLen = Math.max(movies.length, tv.length);
    for (let i = 0; i < maxLen; i++) {
        if (movies[i]) all.push({ ...movies[i], type: 'movie' });
        if (tv[i]) all.push({ ...tv[i], type: 'tv' });
    }
    return all.slice(0, 36); // Limit to top 36
  }, [movies, tv]);

  const getImgUrl = (path) => {
    if (!path) return 'https://via.placeholder.com/500x750?text=Premium+Content';
    return path.startsWith('http') ? path : `https://image.tmdb.org/t/p/w500${path}`;
  };

  if (mixed.length === 0) return null;

  return (
    <div className="container mx-auto px-4 md:px-12 mt-40 pb-40">
       <div className="flex items-center gap-6 mb-20 px-4">
          <div className="w-2.5 h-12 bg-primary shadow-2xl shadow-primary/40"></div>
          <h2 className="text-white text-6xl font-black uppercase tracking-tighter italic">Découverte <span className="text-primary italic tracking-widest uppercase">Netflix Style</span></h2>
       </div>

       <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-12 gap-y-32">
         {mixed.map((item, idx) => (
            <motion.div
              key={`${item.type}-${item.id}`}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: (idx % 6) * 0.05 }}
              viewport={{ once: true }}
              className="group cursor-pointer relative"
            >
              <div className="relative aspect-[2/3] rounded-3xl overflow-hidden shadow-[0_45px_90px_rgba(0,0,0,1)] border border-white/5 transition-all duration-[1s] group-hover:scale-[1.1] group-hover:-translate-y-10 group-hover:border-primary">
                <img 
                  src={getImgUrl(item.poster_path)} 
                  className="w-full h-full object-cover grayscale-[20%] group-hover:grayscale-0 transition-all duration-1000 group-hover:scale-110" 
                  alt={item.title} 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark/100 via-dark/10 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-700 z-10 flex flex-col justify-end p-10">
                    <button className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center text-black shadow-2xl mb-8 hover:bg-primary hover:text-white transition-all transform hover:rotate-6"><Play size={36} fill="currentColor" /></button>
                    <h3 className="text-white font-black uppercase text-2xl italic tracking-tighter leading-none mb-4">{item.title}</h3>
                </div>
              </div>
              <div className="mt-10 px-4 flex flex-col">
                 <h4 className="text-white font-black text-xl uppercase tracking-tight truncate group-hover:text-primary transition-all duration-300 italic">{item.title}</h4>
                 <div className="flex items-center gap-3 mt-3 opacity-40">
                    <TrendingUp size={16} className="text-primary" />
                    <p className="text-[10px] font-black uppercase tracking-[0.5em] italic">TOP RECOMMENDÉ • {item.type === 'movie' ? 'FILM' : 'SÉRIE'}</p>
                 </div>
              </div>
            </motion.div>
         ))}
       </div>
    </div>
  );
};

export default GlobalMixedGrid;
