import React, { useState, useEffect, useRef } from 'react';
import { ViewState, UserProfile, ContentFilter } from '../types';
import { Search, Bell, LogOut, MonitorPlay, User, X } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  currentView: ViewState;
  setView: (view: ViewState) => void;
  currentUser: UserProfile | null;
  onLogout: () => void;
  onSearch: (query: string) => void;
  activeCategory: ContentFilter;
  onCategoryChange: (category: ContentFilter) => void;
}

export const Layout: React.FC<LayoutProps> = ({ 
  children, 
  currentView, 
  setView, 
  currentUser,
  onLogout,
  onSearch,
  activeCategory,
  onCategoryChange
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleSearch = () => {
    if (isSearchOpen) {
      if (!searchQuery) {
         setIsSearchOpen(false);
      }
    } else {
      setIsSearchOpen(true);
      setTimeout(() => searchInputRef.current?.focus(), 100);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchQuery(val);
    onSearch(val);
  };

  const clearSearch = () => {
    setSearchQuery('');
    onSearch('');
    setIsSearchOpen(false);
  };

  if (currentView === 'WATCH') {
    return <div className="bg-zinc-950 min-h-screen text-zinc-100">{children}</div>;
  }

  if (currentView === 'PROFILES') {
    return <div className="bg-zinc-950 min-h-screen text-zinc-100">{children}</div>;
  }

  const getNavLinkClass = (filter: ContentFilter) => {
    const isActive = currentView === 'HOME' && activeCategory === filter;
    return `hover:text-emerald-500 transition cursor-pointer ${isActive ? 'font-bold text-emerald-500' : 'text-zinc-300'}`;
  };

  return (
    <div className="bg-zinc-950 min-h-screen text-zinc-100 font-sans selection:bg-emerald-600 selection:text-white">
      {/* Navigation */}
      <nav 
        className={`fixed top-0 w-full z-50 transition-colors duration-300 px-4 md:px-12 py-4 flex items-center justify-between ${
          isScrolled ? 'bg-zinc-950/95 shadow-lg backdrop-blur-sm' : 'bg-gradient-to-b from-black/80 to-transparent'
        }`}
      >
        <div className="flex items-center gap-8">
          {/* Logo BrasilFlix */}
          <div 
            className="text-2xl md:text-3xl font-bold cursor-pointer tracking-tighter flex items-center gap-1"
            onClick={() => {
              clearSearch();
              setView('HOME');
              onCategoryChange('ALL');
            }}
          >
            <span className="text-emerald-500">Brasil</span>
            <span className="text-amber-400">Flix</span>
          </div>

          {/* Menu Links */}
          <div className="hidden md:flex gap-6 text-sm font-medium">
            <button onClick={() => { setView('HOME'); onCategoryChange('ALL'); }} className={getNavLinkClass('ALL')}>Início</button>
            <button onClick={() => { setView('HOME'); onCategoryChange('SERIES'); }} className={getNavLinkClass('SERIES')}>Séries</button>
            <button onClick={() => { setView('HOME'); onCategoryChange('MOVIES'); }} className={getNavLinkClass('MOVIES')}>Filmes</button>
            
            {currentUser?.type === 'ADULT' && (
               <button 
                 onClick={() => setView('ADMIN_DASHBOARD')} 
                 className={`text-zinc-400 hover:text-emerald-400 transition ${currentView.startsWith('ADMIN') ? 'font-bold text-emerald-500' : ''}`}
               >
                 Painel Admin
               </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-5 text-zinc-100">
          
          {/* Search Bar Animation */}
          <div className={`flex items-center border border-transparent ${isSearchOpen ? 'border-emerald-500 bg-zinc-900/80 rounded' : ''} transition-all duration-300 p-1`}>
             <Search 
               className="w-5 h-5 cursor-pointer hover:text-emerald-500 transition mx-1" 
               onClick={toggleSearch} 
             />
             <input
               ref={searchInputRef}
               type="text"
               value={searchQuery}
               onChange={handleSearchChange}
               placeholder="Títulos, gêneros..."
               className={`bg-transparent text-sm text-white focus:outline-none transition-all duration-300 ease-in-out placeholder-zinc-500 ${isSearchOpen ? 'w-48 md:w-60 opacity-100 px-2' : 'w-0 opacity-0'}`}
               onBlur={() => { if(!searchQuery) setIsSearchOpen(false); }}
             />
             {searchQuery && (
               <X size={16} className="cursor-pointer mx-1 text-zinc-400 hover:text-white" onClick={clearSearch}/>
             )}
          </div>

          <Bell className="w-5 h-5 cursor-pointer hover:text-amber-400 transition" />
          
          <div className="flex items-center gap-2 cursor-pointer group relative">
             <div className="w-8 h-8 rounded bg-zinc-800 overflow-hidden border-2 border-transparent group-hover:border-emerald-500 transition">
                <img src={currentUser?.avatar} alt="Profile" className="w-full h-full object-cover" />
             </div>
             
             {/* Dropdown */}
             <div className="absolute top-full right-0 mt-2 w-48 bg-zinc-900 border border-zinc-700 rounded p-2 opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto transition-opacity duration-200 shadow-xl flex flex-col gap-2">
                <div className="px-2 py-1 text-xs text-emerald-500 font-bold uppercase tracking-wider">Perfil: {currentUser?.name}</div>
                <button 
                  onClick={onLogout}
                  className="flex items-center gap-2 px-2 py-2 text-sm text-zinc-300 hover:text-white hover:bg-zinc-800 rounded w-full text-left transition"
                >
                  <LogOut className="w-4 h-4" /> Sair da conta
                </button>
             </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-20 pb-12 px-4 md:px-12 min-h-[calc(100vh-100px)]">
        {children}
      </main>

      {/* Footer */}
      <footer className="w-full bg-zinc-950 py-10 mt-12 border-t border-zinc-800">
        <div className="max-w-4xl mx-auto text-center text-zinc-500 text-sm">
          <p className="mb-4 flex items-center justify-center gap-2">
            Feito com <span className="text-emerald-500">❤️</span> para valorizar o cinema nacional
          </p>
          <div className="flex justify-center gap-6 text-xs uppercase tracking-wider">
            <span className="hover:text-emerald-500 cursor-pointer transition">Termos de Uso</span>
            <span className="hover:text-emerald-500 cursor-pointer transition">Privacidade</span>
            <span className="hover:text-emerald-500 cursor-pointer transition">Sobre o BrasilFlix</span>
          </div>
          <p className="mt-6 text-xs opacity-50">© 2024 BrasilFlix Inc.</p>
        </div>
      </footer>
    </div>
  );
};