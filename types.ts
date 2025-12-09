export type ProfileType = 'ADULT' | 'TEEN' | 'KIDS';

export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  type: ProfileType;
}

export type ContentType = 'movie' | 'series';

export interface Movie {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string; // maps to poster_url
  videoUrl: string;     // maps to hls_url (for movies)
  category: string;     // maps to genres[0]
  duration: number; 
  releaseYear: number;
  maturityRating: string;
  type: ContentType;    // Discriminator
}

export interface Episode {
  id: string;
  seriesId: string;
  title: string;
  episodeNumber: number;
  videoUrl: string;
  thumbnailUrl: string;
  description?: string;
}

export interface WatchProgress {
  movieId: string;
  timestamp: number; 
  isFinished: boolean;
  lastUpdated: Date;
}

export interface DashboardStats {
  totalUsers: number;
  activeStreams: number;
  bandwidthUsedGB: number;
  monthlyCost: number;
}

export type ViewState = 
  | 'PROFILES' 
  | 'HOME' 
  | 'WATCH' 
  | 'SEARCH'
  | 'ADMIN_DASHBOARD' 
  | 'ADMIN_UPLOAD';

export type ContentFilter = 'ALL' | 'MOVIES' | 'SERIES';
