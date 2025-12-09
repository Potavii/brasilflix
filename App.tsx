
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { ProfileSelection } from './components/ProfileSelection';
import { AdminPanel } from './components/AdminPanel';
import { Watch } from './components/Watch';
import { InfoModal } from './components/InfoModal';
import { SkeletonCard, SkeletonHero } from './components/LoadingComponents'; // Import loading components
import { databaseService } from './services/databaseService';
import { ViewState, UserProfile, Movie, WatchProgress, ContentFilter, Episode } from './types';
import { Play, Info, ChevronRight, SearchX } from 'lucide-react';

export default function App() {
  const [view, setView] = useState<ViewState>('PROFILES');
  const [adminView, setAdminView] = useState<'DASHBOARD' | 'UPLOAD'>('DASHBOARD');
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  
  // Data State
  const [movies, setMovies] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(true); // Loading State
  const [continueWatching, setContinueWatching] = useState<WatchProgress[]>([]);
  const [featuredMovie, setFeaturedMovie] = useState<Movie | null>(null);
  
  // Navigation State
  const [contentFilter, setContentFilter] = useState<ContentFilter>('ALL');

  // Search State
  const [searchResults, setSearchResults] = useState<Movie[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Selection State
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null); // For Player
  const [infoMovie, setInfoMovie] = useState<Movie | null>(null); // For Modal popup

  // Load Initial Data
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      // Simulate network delay for effect (remove setTimeout in production if real DB is fast)
      // await new Promise(resolve => setTimeout(resolve, 1500)); 
      
      const allMovies = await databaseService.getMovies();
      setMovies(allMovies);
      
      // Determine featured movie: PICK A RANDOM ONE from the database
      if (allMovies.length > 0) {
        const randomIndex = Math.floor(Math.random() * allMovies.length);
        setFeaturedMovie(allMovies[randomIndex]);
      }
      
      setIsLoading(false);
    };
    fetchData();
  }, []);

  // Poll for progress updates when on Home
  useEffect(() => {
    if (view === 'HOME') {
      const fetchProgress = async () => {
        const progress = await databaseService.getProgress();
        setContinueWatching(progress);
      };
      fetchProgress();
    }
  }, [view]);

  const handleProfileSelect = (profile: UserProfile) => {
    setCurrentUser(profile);
    setView('HOME');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setView('PROFILES');
  };

  // Opens the Video Player directly
  // Now handles both Movies and specific Episodes
  const startPlayback = (movie: Movie, episode?: Episode) => {
    setInfoMovie(null); // Close modal if open
    
    if (episode) {
      // Create a temporary movie object for the episode playback
      const episodeMovie: Movie = {
        ...movie,
        title: `${movie.title}: ${episode.title}`,
        description: episode.description || movie.description,
        videoUrl: episode.videoUrl,
        id: `ep-${episode.id}` // Unique ID for progress tracking
      };
      setSelectedMovie(episodeMovie);
    } else {
      setSelectedMovie(movie);
    }
    
    setView('WATCH');
  };

  // Opens the Info Popup
  const handleMovieClick = (movie: Movie) => {
    setInfoMovie(movie);
  };

  // Search Logic
  const handleSearch = async (query: string) => {
    if (!query.trim()) {
      setView('HOME');
      setIsSearching(false);
      return;
    }

    if (view !== 'SEARCH') setView('SEARCH');
    setIsSearching(true);
    
    const results = await databaseService.searchMovies(query);
    setSearchResults(results);
    setIsSearching(false);
  };

  // FILTER LOGIC
  const getFilteredMovies = () => {
    if (contentFilter === 'ALL') return movies;
    if (contentFilter === 'MOVIES') return movies.filter(m => m.type === 'movie');
    if (contentFilter === 'SERIES') return movies.filter(m => m.type === 'series');
    return movies;
  };

  const filteredMovies = getFilteredMovies();

  // --- Render Views ---

  if (view === 'PROFILES') {
    return <ProfileSelection onSelect={handleProfileSelect} />;
  }

  if (view === 'WATCH' && selectedMovie) {
    return (
      <Watch 
        movie={selectedMovie} 
        onClose={() => setView('HOME')} 
      />
    );
  }

  return (
    <Layout 
      currentView={view} 
      setView={setView} 
      currentUser={currentUser}
      onLogout={handleLogout}
      onSearch={handleSearch}
      activeCategory={contentFilter}
      onCategoryChange={setContentFilter}
    >
      {/* Modal Popup */}
      {infoMovie && (
        <InfoModal 
          movie={infoMovie} 
          onClose={() => setInfoMovie(null)} 
          onPlay={(episode) => startPlayback(infoMovie, episode)} 
        />
      )}

      {view.startsWith('ADMIN') ? (
        <AdminPanel 
          onBack={() => setView('HOME')} 
          view={adminView}
          onChangeView={setAdminView}
        />
      ) : view === 'SEARCH' ? (
        // --- SEARCH RESULTS VIEW ---
        <div className="animate-fade-in">
          <h2 className="text-zinc-400 text-lg mb-6">
            {isSearching ? 'Buscando...' : `Encontramos ${searchResults.length} resultados`}
          </h2>
          {isSearching ? (
             <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
               {Array.from({ length: 10 }).map((_, i) => (
                 <SkeletonCard key={i} />
               ))}
             </div>
          ) : searchResults.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
               <SearchX size={48} className="mb-4 opacity-50"/>
               <p>Nenhum título encontrado.</p>
               <p className="text-sm">Tente buscar por gêneros como "Documentário" ou nomes.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {searchResults.map(movie => (
                <div 
                  key={movie.id} 
                  className="relative group cursor-pointer aspect-video rounded-md overflow-hidden transition-all duration-300 hover:z-20 hover:scale-105 shadow-lg bg-zinc-800"
                  onClick={() => handleMovieClick(movie)}
                >
                   <img src={movie.thumbnailUrl} alt={movie.title} className="w-full h-full object-cover" />
                   <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                      <h3 className="font-bold text-sm text-white">{movie.title}</h3>
                      <div className="flex gap-2 text-[10px] text-zinc-300 mt-1">
                        <span>{movie.category}</span>
                      </div>
                   </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        // --- HOME VIEW ---
        <div className="animate-fade-in pb-20">
          
          {/* 1. Hero Section Logic (Skeleton vs Real) */}
          {isLoading ? (
            <SkeletonHero />
          ) : (
            featuredMovie && (contentFilter === 'ALL' || (contentFilter === 'MOVIES' && featuredMovie.type === 'movie') || (contentFilter === 'SERIES' && featuredMovie.type === 'series')) && (
              <div className="relative mb-12 h-[65vh] w-full flex items-end animate-fade-in">
                 <div className="absolute inset-0 top-0 w-full h-full -z-10 overflow-hidden rounded-lg shadow-2xl bg-zinc-900">
                    {/* IMAGEM DO BANCO DE DADOS: Agora vem PRIMEIRO para ficar ao fundo */}
                    <img 
                      src={featuredMovie.thumbnailUrl} 
                      alt={featuredMovie.title} 
                      className="absolute inset-0 w-full h-full object-cover object-top"
                    />

                    {/* Dark Tropical Gradients: Vêm DEPOIS para ficar POR CIMA da imagem */}
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/40 to-transparent" />
                 </div>

                 <div className="max-w-2xl pb-10 px-4 md:px-0 z-10">
                    <span className="text-emerald-500 font-bold tracking-widest text-xs mb-2 block uppercase flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
                      Destaque da Semana
                    </span>
                    <h1 className="text-5xl md:text-7xl font-bold mb-4 leading-tight text-white drop-shadow-lg">{featuredMovie.title}</h1>
                    <p className="text-lg text-zinc-200 mb-8 line-clamp-3 text-shadow-md font-light max-w-xl">{featuredMovie.description}</p>
                    
                    <div className="flex gap-4">
                      <button 
                        onClick={() => {
                          if (featuredMovie.type === 'series') {
                            handleMovieClick(featuredMovie);
                          } else {
                            startPlayback(featuredMovie);
                          }
                        }}
                        className="bg-emerald-600 text-white px-8 py-3 rounded-md font-bold flex items-center gap-2 hover:bg-emerald-700 transition shadow-lg shadow-emerald-900/50"
                      >
                        <Play fill="white" size={24} /> Assistir Agora
                      </button>
                      <button 
                        onClick={() => handleMovieClick(featuredMovie)}
                        className="bg-zinc-800/80 text-white px-8 py-3 rounded-md font-bold flex items-center gap-2 hover:bg-zinc-700 transition backdrop-blur-sm"
                      >
                        <Info size={24} /> Sinopse
                      </button>
                    </div>
                 </div>
              </div>
            )
          )}

          {/* 2. Continue Watching Shelf */}
          {contentFilter === 'ALL' && continueWatching.length > 0 && !isLoading && (
            <div className="mb-12">
              <h2 className="text-xl font-bold text-zinc-100 mb-4 hover:text-emerald-500 cursor-pointer flex items-center gap-2 group transition">
                Continuar Assistindo <ChevronRight className="opacity-0 group-hover:opacity-100 transition duration-300 text-amber-400" size={20}/>
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {continueWatching.map(item => {
                  const movie = movies.find(m => m.id === item.movieId);
                  if (!movie) return null;
                  return (
                    <div 
                      key={item.movieId} 
                      className="relative group cursor-pointer aspect-video rounded-md overflow-hidden ring-1 ring-white/5"
                      onClick={() => handleMovieClick(movie)}
                    >
                       <img src={movie.thumbnailUrl} className="w-full h-full object-cover transition duration-300 group-hover:scale-105" />
                       <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                          <div className="bg-emerald-600/90 rounded-full p-3 shadow-lg transform scale-90 group-hover:scale-100 transition">
                             <Play fill="white" size={20} className="ml-1" />
                          </div>
                       </div>
                       <div className="absolute bottom-0 left-0 w-full h-1 bg-zinc-700">
                          <div className="h-full bg-emerald-500" style={{ width: '45%' }}></div>
                       </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Main Grid Shelf with Skeleton Support */}
          <div className="mb-10">
             <h2 className="text-xl font-bold text-zinc-100 mb-4 flex items-center gap-2">
               {contentFilter === 'ALL' ? 'Em Alta no Brasil' : contentFilter === 'MOVIES' ? 'Filmes Nacionais' : 'Séries Originais'}
             </h2>
             
             {isLoading ? (
               <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {/* Render 10 Skeletons */}
                  {Array.from({ length: 10 }).map((_, i) => (
                    <SkeletonCard key={i} />
                  ))}
               </div>
             ) : filteredMovies.length === 0 ? (
               <p className="text-zinc-500 italic">Nenhum conteúdo disponível nesta categoria.</p>
             ) : (
               <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {filteredMovies.map(movie => (
                    <div 
                      key={movie.id} 
                      className="relative group cursor-pointer aspect-video rounded-md overflow-hidden transition-all duration-300 hover:z-20 hover:scale-105 shadow-lg bg-zinc-800"
                      onClick={() => handleMovieClick(movie)}
                    >
                       <img src={movie.thumbnailUrl} alt={movie.title} className="w-full h-full object-cover" />
                       <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                          <h3 className="font-bold text-sm text-white">{movie.title}</h3>
                          <div className="flex gap-2 text-[10px] text-zinc-300 mt-1">
                            <span className="text-emerald-400 font-medium">{movie.category}</span>
                            <span className="border border-zinc-600 px-1 rounded bg-black/50">{movie.maturityRating}</span>
                          </div>
                       </div>
                    </div>
                  ))}
               </div>
             )}
          </div>
        </div>
      )}
    </Layout>
  );
}
