import React from 'react';
import CategorySection from '../components/anime/CategorySection';
import HeroSlider from '../components/HeroSlider';
import { jikanApi } from '../api/jikan';

const HomePage = () => {
  return (
    <div className="pb-20 bg-dark">
      <HeroSlider />
      
      <div className="space-y-4">
        {/* Anime rows only */}
        <CategorySection title="Action & Combat" genreId={1} />
        <CategorySection title="Univers Shonen" genreId={27} />
        <CategorySection title="Légendes Fantastiques" genreId={10} />
        <CategorySection title="Comédies Déjantées" genreId={4} />
        <CategorySection title="Drames & Émotions" genreId={8} />
        <CategorySection title="Mystère & Suspense" genreId={7} />
        
        <CategorySection title="Les Plus Populaires" fetchFn={() => jikanApi.getTopAnime('bypopularity')} />
        <CategorySection title="Nouveautés de la Saison" fetchFn={() => jikanApi.getRecentAnime()} />
      </div>
    </div>
  );
};

export default HomePage;
