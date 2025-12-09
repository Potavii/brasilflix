
import React, { useRef, useEffect, useState } from 'react';
import { ArrowLeft, MessageSquare, Send, X, Sparkles, AlertTriangle } from 'lucide-react';
import { Movie } from '../types';
import { databaseService } from '../services/databaseService';
import { geminiService } from '../services/geminiService';
import { LoadingSpinner } from './LoadingComponents';

interface WatchProps {
  movie: Movie;
  onClose: () => void;
}

export const Watch: React.FC<WatchProps> = ({ movie, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showChat, setShowChat] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'ai', text: string}[]>([]);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  
  // Player States
  const [isBuffering, setIsBuffering] = useState(true); 
  const [hasError, setHasError] = useState<string | null>(null);
  
  const saveInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  // Handle Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Initial Load & Autoplay Logic
  useEffect(() => {
    // Check if URL exists before doing anything
    if (!movie.videoUrl) {
        setHasError("A URL do vídeo não foi encontrada no banco de dados.");
        setIsBuffering(false);
        return;
    }

    const video = videoRef.current;
    if (!video) return;

    // Reset states when movie changes
    setHasError(null);
    setIsBuffering(true);
    video.load(); // Force reload the source

    const attemptPlay = async () => {
      try {
        await video.play();
      } catch (err) {
        console.warn("Autoplay prevenido pelo navegador ou falha na fonte:", err);
        // Don't set error here, waiting for onError event
      }
    };
    attemptPlay();

    // Progress Tracking
    saveInterval.current = setInterval(() => {
      if (video && !video.paused && !video.ended) {
        databaseService.saveProgress(movie.id, video.currentTime, video.duration);
      }
    }, 5000);

    return () => {
      if (saveInterval.current) clearInterval(saveInterval.current);
    };
  }, [movie]);

  const handleVideoError = () => {
    const err = videoRef.current?.error;
    let msg = "Erro desconhecido ao carregar vídeo.";
    if (err) {
      if (err.code === 3) msg = "Erro de decodificação. O arquivo pode estar corrompido.";
      if (err.code === 4) msg = "Formato não suportado ou URL inválida (404).";
    }
    console.error("Video Error Object:", err);
    setHasError(msg);
    setIsBuffering(false);
  };

  const handleAiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput;
    setChatInput('');
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoadingAi(true);

    const response = await geminiService.askAboutMovie(userMsg, { 
      title: movie.title, 
      description: movie.description 
    });

    setChatHistory(prev => [...prev, { role: 'ai', text: response }]);
    setIsLoadingAi(false);
  };

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col group relative font-sans">
      
      {/* Top Bar - Z-Index alto para ficar sempre sobre o erro */}
      <div className="absolute top-0 left-0 w-full p-6 bg-gradient-to-b from-black/90 to-transparent z-50 flex justify-between items-center transition-opacity duration-300 opacity-0 group-hover:opacity-100 pointer-events-none hover:opacity-100">
        <button 
          onClick={onClose} 
          className="text-white hover:text-emerald-400 hover:bg-emerald-950/30 flex items-center gap-3 transition-all cursor-pointer pointer-events-auto bg-black/40 px-5 py-2 rounded-full backdrop-blur-md border border-white/10 shadow-lg"
        >
          <ArrowLeft size={24} />
          <span className="font-bold text-lg drop-shadow-md">Voltar ao Catálogo</span>
        </button>
      </div>

      {/* Video Area */}
      <div className="flex-1 relative bg-zinc-950 flex items-center justify-center w-full h-full overflow-hidden">
        
        {/* Buffering Indicator */}
        {isBuffering && !hasError && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/40 pointer-events-none">
            <LoadingSpinner size="large" />
          </div>
        )}

        {/* Error Message Display - Com padding top maior e z-index ajustado */}
        {hasError && (
          <div className="absolute inset-0 z-40 flex flex-col items-center justify-start bg-zinc-950/95 text-white p-8 text-center pt-48 md:pt-60 animate-fade-in">
            <AlertTriangle size={64} className="text-amber-500 mb-6" />
            <h3 className="text-2xl font-bold mb-3 text-zinc-100">Não foi possível reproduzir este título</h3>
            <p className="text-zinc-400 mb-8 max-w-lg text-lg leading-relaxed">{hasError}</p>
            
            <div className="bg-black/60 p-6 rounded-lg text-left max-w-2xl w-full border border-zinc-800 shadow-2xl">
              <p className="text-xs text-zinc-500 uppercase font-bold mb-2 tracking-wider">Informação Técnica:</p>
              <div className="flex items-center gap-2 mb-3">
                 <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                 <span className="text-sm font-mono text-zinc-300">Falha de Carregamento (Source Error)</span>
              </div>
              
              <code className="text-sm text-emerald-400 break-all block font-mono bg-zinc-900 p-4 rounded border border-zinc-700 select-all">
                {movie.videoUrl ? `URL: ${movie.videoUrl}` : "Nenhuma URL válida encontrada no banco"}
              </code>
              
              <p className="text-xs text-zinc-500 mt-4 italic border-t border-zinc-800 pt-3">
                 Dica: Verifique no Supabase se o arquivo existe, se o bucket é "Public" e se o link termina em .mp4
              </p>
            </div>

            <button onClick={onClose} className="mt-10 bg-zinc-800 hover:bg-zinc-700 hover:text-white text-zinc-300 px-8 py-3 rounded-md transition font-bold uppercase tracking-widest text-sm border border-zinc-700 hover:border-zinc-500">
              Fechar Player
            </button>
          </div>
        )}

        {/* The Player */}
        {movie.videoUrl && (
            <video 
            ref={videoRef}
            key={movie.videoUrl} // Force remount on URL change
            className="w-full h-full max-h-screen object-contain"
            controls
            autoPlay
            playsInline
            controlsList="nodownload"
            onWaiting={() => setIsBuffering(true)}
            onPlaying={() => setIsBuffering(false)}
            onCanPlay={() => setIsBuffering(false)}
            onError={handleVideoError}
            >
            <source src={movie.videoUrl} type="video/mp4" />
            Seu navegador não suporta a reprodução deste vídeo.
            </video>
        )}

        {/* AI Chat Button */}
        {!hasError && (
          <button 
            onClick={() => setShowChat(!showChat)}
            className="absolute bottom-20 md:bottom-12 right-8 bg-emerald-900/40 backdrop-blur-md border border-emerald-500/30 hover:bg-emerald-600 text-white p-3 rounded-full transition shadow-xl z-20 opacity-0 group-hover:opacity-100 duration-300 ring-1 ring-emerald-500/50"
            title="Perguntar à IA"
          >
            <Sparkles size={24} />
          </button>
        )}
      </div>

      {/* AI Chat Drawer */}
      <div 
        className={`absolute top-0 right-0 h-full w-96 max-w-full bg-zinc-900/95 border-l border-emerald-900/30 transform transition-transform duration-300 z-50 flex flex-col backdrop-blur-lg ${showChat ? 'translate-x-0' : 'translate-x-full'}`}
      >
        <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-black/20">
          <h3 className="font-bold text-white flex items-center gap-2">
            <span className="text-emerald-500 flex items-center gap-1"><Sparkles size={16}/> Cine</span>Guru IA
          </h3>
          <button onClick={() => setShowChat(false)} className="text-zinc-400 hover:text-white transition">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {chatHistory.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-zinc-500 space-y-4">
                <Sparkles size={48} className="opacity-20 text-emerald-500"/>
                <p className="text-center text-sm px-8 leading-relaxed">
                  Estou assistindo <strong>{movie.title}</strong> com você.<br/> 
                  Pergunte sobre a trama, atores ou curiosidades culturais!
                </p>
            </div>
          )}
          {chatHistory.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-emerald-600 text-white rounded-tr-sm' 
                  : 'bg-zinc-800 text-zinc-200 rounded-tl-sm border border-zinc-700'
              }`}>
                {msg.text}
              </div>
            </div>
          ))}
          {isLoadingAi && (
            <div className="flex gap-2 p-2 pl-4">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce delay-75" />
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce delay-150" />
            </div>
          )}
        </div>

        <form onSubmit={handleAiSubmit} className="p-4 border-t border-zinc-800 bg-black/20">
          <div className="relative">
            <input 
              type="text" 
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Pergunte algo..."
              className="w-full bg-zinc-800 border border-zinc-700 rounded-full py-3 pl-4 pr-12 text-sm text-white focus:outline-none focus:border-emerald-500 focus:bg-zinc-800 transition placeholder-zinc-500"
            />
            <button 
              type="submit" 
              disabled={!chatInput.trim() || isLoadingAi}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-emerald-600 rounded-full text-white hover:bg-emerald-500 disabled:opacity-50 disabled:hover:bg-emerald-600 transition"
            >
              <Send size={14} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
