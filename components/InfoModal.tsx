
import React, { useState, useEffect } from 'react';
import { X, Play, Plus, ThumbsUp, Star, Calendar, Clock, ListVideo, AlertCircle } from 'lucide-react';
import { Movie, Episode } from '../types';
import { databaseService } from '../services/databaseService';

interface InfoModalProps {
  movie: Movie;
  onClose: () => void;
  onPlay: (item?: Episode) => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({ movie, onClose, onPlay }) => {
  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [loadingEpisodes, setLoadingEpisodes] = useState(false);

  // Close on backdrop click
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  useEffect(() => {
    if (movie.type === 'series') {
      setLoadingEpisodes(true);
      databaseService.getEpisodes(movie.id).then((data) => {
        setEpisodes(data);
        setLoadingEpisodes(false);
      });
    }
  }, [movie]);

  const handleMainPlayClick = () => {
    if (movie.type === 'series') {
      if (episodes.length > 0) {
        // Play the first episode
        onPlay(episodes[0]);
      } else {
        alert("Nenhum episódio disponível para esta série no momento.");
      }
    } else {
      // Play the movie
      onPlay();
    }
  };

  const hasEpisodes = movie.type === 'series' && episodes.length > 0;
  const canPlay = movie.type === 'movie' || hasEpisodes;

  return (
    <div 
      className="fixed inset-0 z-[60] bg-black/80 flex justify-center overflow-y-auto py-10 px-4 animate-fade-in backdrop-blur-sm"
      onClick={handleBackdropClick}
    >
      <div className="relative bg-zinc-900 w-full max-w-[850px] rounded-lg shadow-2xl overflow-hidden text-white flex flex-col h-fit animate-slide-up border border-zinc-800">
        
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-20 bg-black/50 p-2 rounded-full hover:bg-zinc-700 transition text-zinc-300 hover:text-white"
        >
          <X size={24} />
        </button>

        {/* Hero Image / Banner */}
        <div className="relative h-[450px] w-full">
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-zinc-900/10 to-transparent z-10" />
          <img 
            src={movie.thumbnailUrl} 
            alt={movie.title} 
            className="w-full h-full object-cover"
          />
          
          <div className="absolute bottom-10 left-10 z-20 w-full max-w-[90%]">
             <h2 className="text-4xl md:text-6xl font-bold mb-6 text-shadow-md tracking-tight">{movie.title}</h2>
             
             <div className="flex gap-4">
               <button 
                 onClick={handleMainPlayClick}
                 disabled={movie.type === 'series' && loadingEpisodes}
                 className={`
                   px-8 py-3 rounded-md font-bold flex items-center gap-2 transition text-lg shadow-lg shadow-emerald-900/40
                   ${(!loadingEpisodes && canPlay) 
                     ? 'bg-emerald-600 text-white hover:bg-emerald-700' 
                     : 'bg-zinc-700 text-zinc-400 cursor-not-allowed'}
                 `}
               >
                 {loadingEpisodes ? (
                   <span className="animate-pulse">Carregando...</span>
                 ) : (
                   <>
                     <Play fill="white" size={24} /> 
                     {movie.type === 'series' ? 'Assistir S1:E1' : 'Assistir'}
                   </>
                 )}
               </button>
               
               <button className="border border-zinc-500 text-zinc-300 p-2 rounded-full hover:border-emerald-500 hover:text-emerald-500 hover:bg-emerald-500/10 transition" title="Minha Estante">
                 <Plus size={24} />
               </button>
               <button className="border border-zinc-500 text-zinc-300 p-2 rounded-full hover:border-emerald-500 hover:text-emerald-500 hover:bg-emerald-500/10 transition" title="Gostei">
                 <ThumbsUp size={24} />
               </button>
             </div>
          </div>
        </div>

        {/* Details Section */}
        <div className="px-10 py-8 grid grid-cols-1 md:grid-cols-3 gap-10">
          
          {/* Left Column: Metadata & Description */}
          <div className="md:col-span-2 space-y-6">
            <div className="flex items-center gap-4 text-sm text-zinc-400 font-medium">
               <span className="text-emerald-400 font-bold flex items-center gap-1"><Star size={14} fill="currentColor" /> 98% Relevante</span>
               <span className="flex items-center gap-1"><Calendar size={14}/> {movie.releaseYear}</span>
               <span className="border border-zinc-600 px-2 py-0.5 rounded text-xs bg-zinc-800">{movie.maturityRating}</span>
               {movie.type === 'movie' && (
                 <span className="flex items-center gap-1"><Clock size={14}/> {Math.floor(movie.duration / 60)} min</span>
               )}
               {movie.type === 'series' && (
                 <span className="flex items-center gap-1"><ListVideo size={14}/> {episodes.length} Episódios</span>
               )}
            </div>

            <div>
              <h3 className="text-zinc-500 text-sm font-bold uppercase tracking-wider mb-2">Sinopse</h3>
              <p className="text-zinc-100 text-lg leading-relaxed font-light">
                {movie.description}
              </p>
            </div>

            {/* SERIES: Episodes List */}
            {movie.type === 'series' && (
              <div className="mt-8 border-t border-zinc-800 pt-6">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                   <ListVideo className="text-emerald-500"/> Episódios
                </h3>
                {loadingEpisodes ? (
                  <div className="flex items-center gap-2 text-zinc-500 italic py-4">
                    <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                    Buscando episódios...
                  </div>
                ) : episodes.length === 0 ? (
                  <div className="flex flex-col items-center justify-center bg-zinc-950/50 p-6 rounded border border-zinc-800 text-zinc-500">
                     <AlertCircle size={32} className="mb-2 opacity-50"/>
                     <p>Nenhum episódio encontrado para esta série.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {episodes.map((ep) => (
                      <div 
                        key={ep.id} 
                        className="flex gap-4 p-3 hover:bg-zinc-800 rounded-md cursor-pointer group transition border border-transparent hover:border-zinc-700 items-center"
                        onClick={() => onPlay(ep)}
                      >
                        <div className="text-2xl text-zinc-500 font-bold flex items-center w-8 justify-center group-hover:text-emerald-500 transition">{ep.episodeNumber}</div>
                        <div className="relative w-36 h-20 flex-shrink-0 overflow-hidden rounded bg-zinc-950">
                           <img src={ep.thumbnailUrl || movie.thumbnailUrl} className="w-full h-full object-cover transition group-hover:scale-105 opacity-80 group-hover:opacity-100" alt={ep.title}/>
                           <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition bg-black/40">
                              <Play fill="white" size={20} />
                           </div>
                        </div>
                        <div className="flex-1 py-1 min-w-0">
                          <h4 className="font-bold text-zinc-100 mb-1 group-hover:text-emerald-400 transition truncate">{ep.title}</h4>
                          <p className="text-sm text-zinc-400 line-clamp-2">{ep.description || "Sem descrição disponível."}</p>
                        </div>
                        <div className="hidden sm:flex items-center text-zinc-500 text-sm whitespace-nowrap pl-2">
                           45m
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Extra Info */}
          <div className="text-sm space-y-6">
             <div>
                <span className="text-zinc-500 block mb-1">Gêneros:</span>
                <span className="text-emerald-400 hover:underline cursor-pointer font-medium">{movie.category}</span>
             </div>
             <div>
                <span className="text-zinc-500 block mb-1">Elenco:</span>
                <span className="text-zinc-300">Wagner Moura, Alice Braga, Selton Mello</span>
             </div>
             <div>
                <span className="text-zinc-500 block mb-1">Direção:</span>
                <span className="text-zinc-300">Fernando Meirelles</span>
             </div>

             {/* Fake Rating System */}
             <div className="pt-6 border-t border-zinc-800">
               <p className="text-sm text-zinc-500 mb-3">Avalie esta obra:</p>
               <div className="flex gap-2">
                 {[1, 2, 3, 4, 5].map((star) => (
                   <button
                     key={star}
                     onMouseEnter={() => setHoverRating(star)}
                     onMouseLeave={() => setHoverRating(0)}
                     onClick={() => setRating(star)}
                     className="transition transform hover:scale-110 focus:outline-none"
                   >
                     <Star 
                       size={24} 
                       fill={(hoverRating || rating) >= star ? "#fbbf24" : "none"} // amber-400
                       color={(hoverRating || rating) >= star ? "#fbbf24" : "#52525b"} // zinc-600
                     />
                   </button>
                 ))}
               </div>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
};
