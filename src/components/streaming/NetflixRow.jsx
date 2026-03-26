import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Plus, ChevronDown, Star, ThumbsUp, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import MediaModal from './MediaModal';

const NetflixRow = ({ title, data, type = 'movie' }) => {
  const [selectedId, setSelectedId] = useState(null);
  const rowRef = useRef(null);

  const scroll = (direction) => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth;
      rowRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  return (
    <section className="mb-12 relative group/row">
      <MediaModal 
        id={selectedId} 
        type={type} 
        isOpen={!!selectedId} 
        onClose={() => setSelectedId(null)} 
      />
      
      <div className="flex items-center justify-between mb-4 px-4 md:px-12">
        <h2 className="text-xl md:text-2xl font-bold text-white/90 hover:text-white transition-colors cursor-pointer">
          {title} <span className="text-primary ml-1">›</span>
        </h2>
      </div>

      <div className="relative group/nav">
        {/* Navigation Buttons */}
        <button 
          onClick={() => scroll('left')}
          className="absolute left-0 top-0 bottom-0 z-20 w-12 bg-black/50 opacity-0 group-hover/nav:opacity-100 transition-opacity flex items-center justify-center text-white"
        >
          <ChevronLeft size={40} />
        </button>

        <div 
          ref={rowRef}
          className="flex gap-2 overflow-x-auto scrollbar-hide px-4 md:px-12 pb-16 pt-4 scroll-smooth"
        >
          {data.map((item, idx) => (
            <div
              key={item.id}
              className="relative flex-none w-[200px] md:w-[240px] transition-all duration-300 hover:z-30 hover:scale-125 hover:mx-8 first:hover:ml-0"
              onClick={() => setSelectedId(item.id)}
            >
              {/* Card Container */}
              <div className="relative aspect-[2/3] rounded-md overflow-hidden bg-dark-light cursor-pointer shadow-2xl shadow-black/80">
                <img 
                   src={item.image} 
                   alt={item.title} 
                   className="w-full h-full object-cover" 
                />
                
                {/* Hover Details Overlay (Netflix style) */}
                <div className="absolute inset-0 bg-dark-light opacity-0 hover:opacity-100 transition-all duration-300 flex flex-col">
                   <img 
                      src={item.image} 
                      className="w-full h-32 object-cover" 
                      alt="" 
                   />
                   <div className="p-4 flex flex-col gap-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-black">
                           <Play size={16} fill="black" />
                        </div>
                        <div className="w-8 h-8 rounded-full border-2 border-white/50 flex items-center justify-center text-white hover:border-white">
                           <Plus size={16} />
                        </div>
                        <div className="w-8 h-8 rounded-full border-2 border-white/50 flex items-center justify-center text-white ml-auto">
                           <ChevronDown size={16} />
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 text-[10px] font-bold">
                         <span className="text-green-500">{Math.floor(Math.random() * 20 + 80)}% Match</span>
                         <span className="border border-white/40 px-1 rounded-sm text-white/60">16+</span>
                         <span className="text-white/60">{item.year}</span>
                      </div>
                      
                      <h4 className="text-white text-xs font-bold line-clamp-1">{item.title}</h4>
                      
                      <div className="flex flex-wrap gap-2">
                         <span className="text-[8px] text-white/40">Action • Thriller • Sci-Fi</span>
                      </div>
                   </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <button 
          onClick={() => scroll('right')}
          className="absolute right-0 top-0 bottom-0 z-20 w-12 bg-black/50 opacity-0 group-hover/nav:opacity-100 transition-opacity flex items-center justify-center text-white"
        >
          <ChevronRight size={40} />
        </button>
      </div>
    </section>
  );
};

export default NetflixRow;
