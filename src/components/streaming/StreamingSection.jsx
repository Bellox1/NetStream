import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Play, Plus, ChevronDown, ChevronLeft, ChevronRight, ThumbsUp, Check } from 'lucide-react';
import MediaModal from './MediaModal';
import { useFavorites } from '../../context/FavoritesContext';

const StreamingSection = ({ title, data, type = 'movie' }) => {
  const [selectedId, setSelectedId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const rowRef = useRef(null);
  const { toggleFavorite, isFavorite } = useFavorites();

  const scroll = (direction) => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth * 0.8 : scrollLeft + clientWidth * 0.8;
      rowRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  return (
    <div className="mb-14 relative group/row px-4 md:px-12 overflow-visible">
      <MediaModal 
        id={selectedId} 
        type={type} 
        isOpen={!!selectedId} 
        onClose={() => setSelectedId(null)} 
      />
      
      <h2 className="text-[2vw] font-black text-[#e5e5e5] mb-6 hover:text-white transition-colors cursor-pointer inline-flex items-center gap-2 group ml-4 tracking-tighter italic">
        {title}
        <span className="text-primary text-[0.9vw] opacity-0 group-hover:opacity-100 transition-all ml-4 font-black tracking-[0.5em] uppercase italic translate-x-3 group-hover:translate-x-0">›</span>
      </h2>

      <div className="relative group/nav flex items-center">
        {/* Navigation Buttons */}
        <button 
          onClick={(e) => { e.stopPropagation(); scroll('left'); }}
          className="absolute left-0 top-0 bottom-0 z-[100] w-[4%] bg-black/60 opacity-0 group-hover/nav:opacity-100 transition-opacity flex items-center justify-center text-white backdrop-blur-sm"
        >
          <ChevronLeft size={64} strokeWidth={4} />
        </button>

        <div 
          ref={rowRef}
          className="flex gap-4 overflow-x-auto scrollbar-hide py-20 px-[2%] scroll-smooth items-center"
        >
          {data.map((item, idx) => (
            <div
              key={item.id}
              className={`flex-none w-[18vw] min-w-[220px] transition-all duration-300 relative
                ${hoveredId === item.id ? 'z-50 scale-[1.3] mx-10' : 'z-10'}
                ${hoveredId && hoveredId !== item.id ? 'opacity-40 blur-[4px]' : ''}`}
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => setSelectedId(item.id)}
            >
              <div className="relative aspect-[2/3] rounded-lg overflow-hidden bg-[#141414] shadow-[0_20px_50px_rgba(0,0,0,0.8)] border border-white/10 cursor-pointer shadow-black">
                <img 
                   src={item.image} 
                   alt={item.title} 
                   className="w-full h-full object-cover transition-transform duration-700 group-hover/card:scale-105" 
                />
                
                {hoveredId === item.id && (
                   <motion.div 
                     initial={{ opacity: 0, y: 0 }}
                     animate={{ opacity: 1, y: 0 }}
                     className="absolute inset-x-0 bottom-0 bg-[#181818] p-4 shadow-2xl flex flex-col border-t border-white/10"
                   >
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-black shadow-2xl">
                           <Play size={20} fill="black" />
                        </div>
                        <div 
                           onClick={(e) => { e.stopPropagation(); toggleFavorite({ ...item, type }); }}
                           className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all ${isFavorite(item.id) ? 'bg-primary border-primary text-white' : 'border-white/50 text-white hover:border-white bg-black/20'}`}
                        >
                           {isFavorite(item.id) ? <Check size={20} /> : <Plus size={20} />}
                        </div>
                        <div className="w-10 h-10 rounded-full border-2 border-white/40 flex items-center justify-center text-white ml-auto">
                           <ChevronDown size={20} />
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3 text-[10px] font-black text-white mb-3 uppercase tracking-widest">
                         <span className="text-[#46d369]">{Math.floor(Math.random() * 10 + 90)}% Match</span>
                         <span className="border border-white/40 px-2 rounded-sm bg-white/5">4K</span>
                         <span className="text-white/40">{item.year}</span>
                      </div>
                      
                      <h4 className="text-white text-xs font-black uppercase line-clamp-1 italic tracking-tight">{item.title}</h4>
                   </motion.div>
                )}
              </div>
            </div>
          ))}
        </div>

        <button 
          onClick={(e) => { e.stopPropagation(); scroll('right'); }}
          className="absolute right-0 top-0 bottom-0 z-[100] w-[4%] bg-black/60 opacity-0 group-hover/nav:opacity-100 transition-opacity flex items-center justify-center text-white backdrop-blur-sm"
        >
          <ChevronRight size={64} strokeWidth={4} />
        </button>
      </div>
    </div>
  );
};

export default StreamingSection;
