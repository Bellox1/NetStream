import React from 'react';
import CategorySection from '../components/anime/CategorySection';
import HeroSlider from '../components/HeroSlider';
import { jikanApi } from '../api/jikan';
import GlobalMixedGrid from '../components/streaming/GlobalMixedGrid';

const HomePage = () => {
  return (
    <div className="pb-20 bg-dark">
      <HeroSlider />
      
      <div className="space-y-4">
        <CategorySection title="Action Non-Stop" genreId={1} />
        <CategorySection title="Univers Shonen" genreId={27} />
        <CategorySection title="Épopées Fantastiques" genreId={10} />
        <CategorySection title="Comédies Culte" genreId={4} />
        <CategorySection title="Drames & Émotions" genreId={8} />
        <CategorySection title="Sports & Passion" genreId={30} />
        <CategorySection title="Mystère & Suspense" genreId={7} />
        <CategorySection title="Horreur & Obscurité" genreId={14} />
        
        <CategorySection title="Les Incontournables" fetchFn={() => jikanApi.getTopAnime('bypopularity')} />
        <CategorySection title="Nouveautés Saisonnières" fetchFn={() => jikanApi.getRecentAnime()} />
      </div>

      {/* Full Catalog (Mixed) */}
      <GlobalMixedGrid />
    </div>
  );
};

export default HomePage;
