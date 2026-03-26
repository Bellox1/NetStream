import React from 'react';
import { Routes, Route, BrowserRouter as Router } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import AnimeDetails from './pages/AnimeDetails';
import PlayerPage from './pages/PlayerPage';
import ScanPage from './pages/ScanPage';
import FavoritesPage from './pages/FavoritesPage';
import MoviesPage from './pages/MoviesPage';
import SeriesPage from './pages/SeriesPage';
import { FavoritesProvider } from './context/FavoritesContext';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes cache
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  return (
    <FavoritesProvider>
      <QueryClientProvider client={queryClient}>
        <Router>
          <div className="flex flex-col min-h-screen">
            <Navbar />
            <main className="flex-grow pt-16">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/anime/:id" element={<AnimeDetails />} />
                <Route path="/player/:id/:episode" element={<PlayerPage />} />
                <Route path="/manga/:id" element={<ScanPage />} />
                <Route path="/favorites" element={<FavoritesPage />} />
                <Route path="/movies" element={<MoviesPage />} />
                <Route path="/series" element={<SeriesPage />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </Router>
      </QueryClientProvider>
    </FavoritesProvider>
  );
}

export default App;
