import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Trash2, ChevronLeft, Play } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFavorites } from '../context/FavoritesContext';

const FavoritesPage = () => {
  const { favorites, removeFavorite, toggleFavorite } = useFavorites();

  const clearAll = () => {
    if (window.confirm('Voulez-vous vraiment vider votre liste de favoris ?')) {
       favorites.forEach(f => removeFavorite(f.id));
    }
  };

  return (
    <div className="container mx-auto px-4 md:px-8 py-12 min-h-screen">
      <div className="flex items-center justify-between mb-12">
        <div className="flex items-center gap-4">
          <Link to="/" className="p-2 hover:bg-white/5 rounded-full transition-all text-white/40 hover:text-white">
            <ChevronLeft size={24} />
          </Link>
          <h1 className="text-3xl font-black text-white uppercase tracking-tighter flex items-center gap-3 italic">
             <Heart size={32} className="text-primary fill-primary" /> MA <span className="text-primary">LISTE</span>
          </h1>
        </div>
        
        {favorites.length > 0 && (
          <button 
            onClick={clearAll}
            className="text-xs font-black uppercase text-white/20 hover:text-red-500 transition-colors flex items-center gap-2 tracking-widest"
          >
            <Trash2 size={14} /> Tout supprimer
          </button>
        )}
      </div>

      <AnimatePresence mode="popLayout">
        {favorites.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {favorites.map((item, index) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="relative group group/card transition-all"
              >
                <div className="relative aspect-[2/3] rounded-xl overflow-hidden shadow-2xl border border-white/5 group-hover:border-primary/50 group-hover:scale-105 transition-all outline outline-0 group-hover:outline-4 outline-primary/20">
                    <img src={item.image} className="w-full h-full object-cover" alt={item.title} />
                    <div className="absolute inset-0 bg-gradient-to-t from-dark via-transparent to-transparent opacity-80"></div>
                    
                    <div className="absolute inset-x-0 bottom-0 p-4">
                        <h3 className="text-white font-black uppercase italic text-xs mb-2 leading-tight drop-shadow-lg">{item.title}</h3>
                        <div className="flex items-center justify-between">
                            <span className="text-[10px] text-white/40 font-bold uppercase">{item.year}</span>
                            <span className="text-[10px] bg-primary/20 text-primary px-2 rounded-full uppercase font-black">{item.type}</span>
                        </div>
                    </div>

                    {/* Actions Overlay */}
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-4">
                         <button className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-black shadow-xl hover:scale-110 active:scale-95 transition-all">
                             <Play size={20} fill="black" />
                         </button>
                         <button 
                             onClick={() => removeFavorite(item.id)}
                             className="w-10 h-10 rounded-full bg-red-500 flex items-center justify-center text-white shadow-xl hover:scale-110 active:scale-95 transition-all"
                             title="Retirer"
                         >
                             <Trash2 size={20} />
                         </button>
                    </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-32 text-center mx-auto max-w-2xl px-6"
          >
            <div className="relative mb-8">
               <Heart size={80} className="text-primary/10 animate-pulse" />
               <Heart size={40} className="text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-20" />
            </div>
            <h2 className="text-2xl font-black text-white mb-2 uppercase tracking-tighter italic">Ta liste est vide, chef !</h2>
            <p className="text-sm text-white/40 mb-10 max-w-sm leading-relaxed">
               Ta bibliothèque n'attend que tes pépites. Explore le catalogue et ajoute tes films et animés préférés !
            </p>
            <Link 
               to="/" 
               className="bg-primary px-10 py-4 rounded-xl text-white font-black uppercase text-sm tracking-widest hover:scale-110 active:scale-95 transition-all shadow-2xl shadow-primary/20"
            >
               Jeter un œil au catalogue
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FavoritesPage;
