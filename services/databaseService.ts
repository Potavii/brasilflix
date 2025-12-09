
import { Movie, WatchProgress, DashboardStats, Episode } from '../types';
import { createClient } from '@supabase/supabase-js';

// ATIVADO: AGORA O SISTEMA VAI BUSCAR DO SEU BANCO DE DADOS
const USE_SUPABASE = true; 

// CONFIGURAÇÃO DO SUPABASE
const getSupabaseConfig = () => {
  let url = '';
  let key = '';

  // 1. Tenta pegar do ambiente (React/Vite) usando nomes explícitos para o Bundler não se perder
  if (typeof process !== 'undefined' && process.env) {
    if (process.env.REACT_APP_SUPABASE_URL) url = process.env.REACT_APP_SUPABASE_URL;
    if (process.env.REACT_APP_SUPABASE_ANON_KEY) key = process.env.REACT_APP_SUPABASE_ANON_KEY;
  }
  
  // @ts-ignore
  if (!url && typeof import.meta !== 'undefined' && import.meta.env) {
    // @ts-ignore
    if (import.meta.env.VITE_SUPABASE_URL) url = import.meta.env.VITE_SUPABASE_URL;
    // @ts-ignore
    if (import.meta.env.VITE_SUPABASE_ANON_KEY) key = import.meta.env.VITE_SUPABASE_ANON_KEY;
  }

  // 2. FALLBACK (PLANO B): Usando suas credenciais reais fornecidas
  if (!url || !key) {
    console.warn("[DatabaseService] Variáveis de ambiente não lidas. Usando fallback hardcoded.");
    url = "https://kmpzckuavgxgflfxrogk.supabase.co";
    key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImttcHpja3Vhdmd4Z2ZsZnhyb2drIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ2MjU1NzgsImV4cCI6MjA4MDIwMTU3OH0.xaefIZB2XXz7NT2nCbTCTB5dCfgpffgmav3SBJu5g_g";
  }

  return { url, key };
};

const { url: supabaseUrl, key: supabaseKey } = getSupabaseConfig();

// Log de depuração
console.log("[DatabaseService] Conectando em:", supabaseUrl);

const supabase = (supabaseUrl && supabaseKey) ? createClient(supabaseUrl, supabaseKey) : null;

// --- DADOS FAKES (MOCK) ---
// Usados apenas se a conexão falhar totalmente
const MOCK_MOVIES: Movie[] = [
  {
    id: '1',
    title: 'Sertão Cyberpunk',
    description: 'No ano de 2077, o cangaceiro digital Lampião.exe luta contra megacorporações.',
    thumbnailUrl: 'https://picsum.photos/seed/sertao/800/450',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    category: 'Ficção Científica',
    duration: 600,
    releaseYear: 2024,
    maturityRating: '16+',
    type: 'movie'
  },
  {
    id: '2',
    title: 'O Auto da Compadecida: A Série',
    description: 'As aventuras de João Grilo e Chicó no sertão da Paraíba.',
    thumbnailUrl: 'https://picsum.photos/seed/auto/800/450',
    videoUrl: '', // Séries não usam essa URL, usam a tabela episodes
    category: 'Comédia',
    duration: 0,
    releaseYear: 1999,
    maturityRating: '12+',
    type: 'series'
  }
];

const MOCK_EPISODES: Episode[] = [
  {
    id: '101',
    seriesId: '2',
    title: 'O Testamento do Cachorro',
    episodeNumber: 1,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    thumbnailUrl: 'https://picsum.photos/seed/ep1/300/170',
    description: 'João Grilo e Chicó tentam convencer o padre a benzer o cachorro da mulher do padeiro.'
  }
];

let localProgress: Record<string, WatchProgress> = {};
let localMovies = [...MOCK_MOVIES];

// HELPER: Função inteligente para achar URL de vídeo em qualquer coluna
const findVideoUrlInObject = (item: any): string => {
  // 1. Tenta os nomes padrões
  if (item.video_url) return item.video_url;
  if (item.hls_url) return item.hls_url;
  if (item.url) return item.url;
  if (item.link) return item.link;
  if (item.file) return item.file;

  // 2. Varredura inteligente: procura qualquer string que pareça um link de video
  const values = Object.values(item);
  for (const val of values) {
    if (typeof val === 'string' && (val.startsWith('http') && (val.includes('.mp4') || val.includes('storage')))) {
      return val;
    }
  }
  return '';
};

export const databaseService = {
  
  // --- 1. LISTAR FILMES/SERIES ---
  getMovies: async (): Promise<Movie[]> => {
    if (USE_SUPABASE) {
      if (!supabase) {
        console.error("ERRO CRÍTICO: Cliente Supabase não pôde ser criado.");
        return localMovies;
      }
      
      try {
        const { data, error } = await supabase.from('movies').select('*');
        if (error) throw error;
        
        // Mapeamento para garantir que pegamos os dados certos
        return data.map((item: any) => ({
          id: item.id.toString(),
          title: item.title,
          description: item.description,
          thumbnailUrl: item.poster_url || item.thumbnail_url || 'https://via.placeholder.com/800x450',
          videoUrl: findVideoUrlInObject(item), // Usa a busca inteligente
          category: item.genres && item.genres.length > 0 ? item.genres[0] : 'Nacional',
          duration: 0,
          releaseYear: item.release_year || 2024,
          maturityRating: item.maturity_rating || '12+',
          type: item.type || 'movie'
        }));
      } catch (err) {
        console.error("Erro ao buscar filmes no Supabase:", err);
        return localMovies;
      }
    }
    return localMovies;
  },

  // --- 2. PEGAR EPISÓDIOS (SÉRIES) ---
  getEpisodes: async (seriesId: string): Promise<Episode[]> => {
    if (USE_SUPABASE && supabase) {
      try {
        console.log(`[Database] Buscando episódios para série ID: ${seriesId}`);
        const { data, error } = await supabase
          .from('episodes')
          .select('*')
          .eq('series_id', seriesId)
          .order('episode_number', { ascending: true });

        if (error) throw error;

        if (!data || data.length === 0) {
            console.warn(`[Database] Nenhum episódio encontrado para série ID ${seriesId}`);
            return [];
        }

        // LOG CRÍTICO PARA DEBUG: Mostra as COLUNAS que vieram do banco
        console.log("[DEBUG] Colunas encontradas no Episódio:", Object.keys(data[0]));
        console.log("[DEBUG] Valores do primeiro Episódio:", data[0]);

        return data.map((item: any) => {
            // Busca URL em qualquer lugar
            const finalUrl = findVideoUrlInObject(item);
            
            if (!finalUrl) {
                console.error(`[ERRO FATAL] Não achei link de vídeo no episódio ${item.id}. Colunas disponíveis:`, Object.keys(item));
            } else {
                console.log(`[SUCESSO] Link encontrado para ep ${item.id}:`, finalUrl);
            }

            return {
                id: item.id.toString(),
                seriesId: item.series_id.toString(),
                title: item.title,
                episodeNumber: item.episode_number,
                videoUrl: finalUrl, 
                thumbnailUrl: item.thumbnail_url || item.poster_url || 'https://via.placeholder.com/300x170',
                description: item.description
            };
        });
      } catch (err) {
        console.error("Erro ao buscar episódios:", err);
        return [];
      }
    }
    return MOCK_EPISODES.filter(e => e.seriesId === seriesId);
  },

  // --- 3. PESQUISAR FILMES ---
  searchMovies: async (query: string): Promise<Movie[]> => {
    if (USE_SUPABASE && supabase) {
      try {
        const { data, error } = await supabase
          .from('movies')
          .select('*')
          .ilike('title', `%${query}%`);
        
        if (error) throw error;

        return data.map((item: any) => ({
          id: item.id.toString(),
          title: item.title,
          description: item.description,
          thumbnailUrl: item.poster_url || item.thumbnail_url,
          videoUrl: findVideoUrlInObject(item),
          category: item.genres?.[0] || 'Geral',
          duration: 0,
          releaseYear: item.release_year || 2024,
          maturityRating: item.maturity_rating || '12+',
          type: item.type || 'movie'
        }));
      } catch (err) {
        console.error("Erro na pesquisa:", err);
        return [];
      }
    }
    return [];
  },

  // --- 4. ADICIONAR NOVO FILME (ADMIN) ---
  addMovie: async (movie: Movie): Promise<void> => {
    if (USE_SUPABASE && supabase) {
      const { error } = await supabase
        .from('movies')
        .insert({
          title: movie.title,
          description: movie.description,
          hls_url: movie.videoUrl, // O Admin salva como hls_url por padrão
          poster_url: movie.thumbnailUrl,
          genres: [movie.category],
          type: movie.type,
          release_year: movie.releaseYear,
          maturity_rating: movie.maturityRating
        });

      if (error) throw error;
      return;
    }
    localMovies.push(movie);
  },

  // --- 5. PROGRESSO ---
  saveProgress: async (movieId: string, timestamp: number, duration: number): Promise<void> => {
    const isFinished = timestamp > (duration * 0.9);
    localProgress[movieId] = { movieId, timestamp, isFinished, lastUpdated: new Date() };
  },

  getProgress: async (): Promise<WatchProgress[]> => {
    return Object.values(localProgress).filter(p => !p.isFinished);
  },

  // --- 6. STATS (ADMIN) ---
  getStats: async (): Promise<DashboardStats> => {
    return {
      totalUsers: 15420,
      activeStreams: 342,
      bandwidthUsedGB: 5200,
      monthlyCost: 1850.00
    };
  }
};
