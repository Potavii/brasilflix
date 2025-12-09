import React from 'react';

// 1. SPINNER (Giratório)
export const LoadingSpinner: React.FC<{ size?: 'small' | 'large' }> = ({ size = 'large' }) => {
  const dims = size === 'large' ? 'w-12 h-12' : 'w-6 h-6';
  const border = size === 'large' ? 'border-4' : 'border-2';

  return (
    <div className="flex justify-center items-center h-full p-4">
      <div className={`relative ${dims}`}>
        {/* Background Ring */}
        <div className={`absolute w-full h-full ${border} border-zinc-800 rounded-full opacity-50`}></div>
        {/* Spinning Ring (Emerald + Amber) */}
        <div 
          className={`absolute w-full h-full ${border} border-t-emerald-500 border-r-amber-400 border-b-emerald-700 border-l-transparent rounded-full animate-spin`}
        ></div>
      </div>
    </div>
  );
};

// 2. SKELETON CARD (Esqueleto Pulsante)
export const SkeletonCard: React.FC = () => {
  return (
    <div className="relative aspect-video rounded-md bg-zinc-800 animate-pulse overflow-hidden shadow-lg border border-zinc-700/50">
      {/* Shimmer effect overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-zinc-700/10 to-transparent skew-x-12 translate-x-[-100%] animate-shimmer"></div>
      
      {/* Fake Content Lines inside the card */}
      <div className="absolute bottom-0 left-0 w-full p-4 space-y-2">
        {/* Title line */}
        <div className="h-4 bg-zinc-700 rounded w-3/4"></div>
        {/* Meta line (genre/rating) */}
        <div className="flex gap-2">
          <div className="h-2 bg-zinc-700 rounded w-1/4"></div>
          <div className="h-2 bg-zinc-700 rounded w-1/6"></div>
        </div>
      </div>
    </div>
  );
};

// 3. SKELETON HERO (Banner Principal)
export const SkeletonHero: React.FC = () => {
  return (
    <div className="relative mb-12 h-[65vh] w-full rounded-lg bg-zinc-900 animate-pulse overflow-hidden">
      <div className="absolute bottom-10 left-4 md:left-10 w-full max-w-xl space-y-4">
        <div className="h-4 bg-zinc-800 rounded w-32"></div>
        <div className="h-12 bg-zinc-800 rounded w-3/4"></div>
        <div className="h-20 bg-zinc-800 rounded w-full"></div>
        <div className="flex gap-4 pt-4">
           <div className="h-12 w-40 bg-zinc-800 rounded"></div>
           <div className="h-12 w-32 bg-zinc-800 rounded"></div>
        </div>
      </div>
    </div>
  );
};