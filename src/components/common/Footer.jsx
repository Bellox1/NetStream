import React from 'react';
import { Link } from 'react-router-dom';
import { Play, Instagram, Twitter, MessageCircle, Github, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-dark text-white/40 py-16 px-4 md:px-8 border-t border-white/5 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary/20 to-transparent"></div>
      
      <div className="container mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 items-start relative z-10">
        <div className="md:col-span-1 space-y-6">
          <Link to="/" className="text-primary font-black text-2xl tracking-tighter flex items-center gap-2">
            <Play className="fill-primary" size={28} />
            NETANIME
          </Link>
          <p className="text-sm font-bold leading-relaxed max-w-sm drop-shadow-md">
            Votre destination ultime pour explorer tout l'univers des animés via les meilleures APIs publiques et légales du web.
          </p>
          <div className="flex items-center gap-4">
             <a href="#" className="p-2 border border-white/5 hover:border-primary/20 bg-white/5 hover:bg-primary/10 rounded-full transition-all text-white/20 hover:text-primary"><Instagram size={18} /></a>
             <a href="#" className="p-2 border border-white/5 hover:border-primary/20 bg-white/5 hover:bg-primary/10 rounded-full transition-all text-white/20 hover:text-primary"><Twitter size={18} /></a>
             <a href="#" className="p-2 border border-white/5 hover:border-primary/20 bg-white/5 hover:bg-primary/10 rounded-full transition-all text-white/20 hover:text-primary"><Github size={18} /></a>
          </div>
        </div>

        <div className="md:col-span-1 space-y-4">
          <h4 className="text-sm font-black text-white uppercase tracking-widest border-l-2 border-primary pl-4 mb-6">Navigation</h4>
          <ul className="space-y-3 font-bold text-sm pl-4">
            <li><Link to="/" className="hover:text-primary transition-colors">Accueil</Link></li>
            <li><Link to="/search?category=top" className="hover:text-primary transition-colors">Top Anime</Link></li>
            <li><Link to="/search?category=seasonal" className="hover:text-primary transition-colors">Saisonniers</Link></li>
            <li><Link to="/search?category=movie" className="hover:text-primary transition-colors">Films</Link></li>
          </ul>
        </div>

        <div className="md:col-span-1 space-y-4">
          <h4 className="text-sm font-black text-white uppercase tracking-widest border-l-2 border-primary pl-4 mb-6">Populaires</h4>
          <ul className="space-y-3 font-bold text-sm pl-4">
            <li><Link to="/search?genres=1" className="hover:text-primary transition-colors">Action</Link></li>
            <li><Link to="/search?genres=22" className="hover:text-primary transition-colors">Romance</Link></li>
            <li><Link to="/search?genres=27" className="hover:text-primary transition-colors">Shonen</Link></li>
            <li><Link to="/search?genres=8" className="hover:text-primary transition-colors">Drama</Link></li>
          </ul>
        </div>

        <div className="md:col-span-1 space-y-4">
          <h4 className="text-sm font-black text-white uppercase tracking-widest border-l-2 border-primary pl-4 mb-6">Aide</h4>
          <ul className="space-y-3 font-bold text-sm pl-4">
            <li><a href="#" className="hover:text-primary transition-colors">Conditions d'utilisations</a></li>
            <li><a href="#" className="hover:text-primary transition-colors">Politique de confidentialité</a></li>
            <li><a href="#" className="hover:text-primary transition-colors">FAQ</a></li>
            <li><a href="#" className="hover:text-primary transition-colors">Nous contacter</a></li>
          </ul>
        </div>
      </div>

      <div className="mt-20 container mx-auto border-t border-white/5 pt-8 flex flex-col md:flex-row items-center justify-between text-xs font-black uppercase tracking-widest text-white/20">
         <p>© 2026 NetAnime. Pas de scrap, juste du code premium.</p>
         <div className="flex items-center gap-2 mt-4 md:mt-0">
            Fait avec <Heart size={12} fill="currentColor" className="text-primary animate-pulse" /> par Antigravity
         </div>
      </div>
    </footer>
  );
};

export default Footer;
