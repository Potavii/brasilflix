
import React, { useState } from 'react';
import { UserProfile } from '../types';
import { Lock, ArrowRight, X } from 'lucide-react';

interface ProfileSelectionProps {
  onSelect: (profile: UserProfile) => void;
}

// Configuração dos Perfis solicitados
const PROFILES: UserProfile[] = [
  { id: '1', name: 'admin', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix&backgroundColor=b6e3f4', type: 'ADULT' },
  { id: '2', name: 'zé', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Annie&backgroundColor=ffdfbf', type: 'TEEN' },
  { id: '3', name: 'ruela', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bubba&backgroundColor=c0aede', type: 'KIDS' }
];

export const ProfileSelection: React.FC<ProfileSelectionProps> = ({ onSelect }) => {
  const [selectedProfile, setSelectedProfile] = useState<UserProfile | null>(null);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleProfileClick = (profile: UserProfile) => {
    setSelectedProfile(profile);
    setPin('');
    setError('');
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Regra de senha: 123 para todos
    if (pin === '123') {
      onSelect(selectedProfile!);
    } else {
      setError('Senha incorreta. Tente 123.');
      setPin('');
    }
  };

  const cancelSelection = () => {
    setSelectedProfile(null);
    setPin('');
    setError('');
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-zinc-950 animate-fade-in text-white relative overflow-hidden">
      
      {/* Background Decorativo */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-emerald-900/20 via-zinc-950 to-zinc-950 -z-10"></div>

      <div className="mb-16 text-center z-10">
         <h1 className="text-4xl md:text-6xl font-medium mb-4 tracking-tight">BrasilFlix</h1>
         <p className="text-emerald-500 uppercase tracking-widest text-sm font-bold">Cinema Independente Nacional</p>
      </div>
      
      {!selectedProfile ? (
        // LISTA DE PERFIS
        <>
          <h2 className="text-2xl md:text-3xl font-light text-zinc-300 mb-10">Quem está assistindo?</h2>
          
          <div className="flex gap-6 md:gap-10 flex-wrap justify-center z-10">
            {PROFILES.map(profile => (
              <div 
                key={profile.id} 
                className="group flex flex-col items-center gap-4 cursor-pointer"
                onClick={() => handleProfileClick(profile)}
              >
                <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden border-4 border-transparent group-hover:border-emerald-500 transition duration-300 shadow-xl group-hover:scale-105 relative">
                   <img src={profile.avatar} alt={profile.name} className="w-full h-full object-cover" />
                   <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                      <Lock className="text-white w-8 h-8" />
                   </div>
                </div>
                <span className="text-zinc-400 group-hover:text-white text-lg transition duration-300 capitalize font-medium">
                  {profile.name}
                </span>
              </div>
            ))}
          </div>

          <button className="mt-16 px-8 py-2 border border-zinc-600 text-zinc-500 hover:text-emerald-400 hover:border-emerald-400 uppercase tracking-widest text-xs transition duration-300 rounded-sm">
            Gerenciar Perfis
          </button>
        </>
      ) : (
        // TELA DE LOGIN (PIN)
        <div className="flex flex-col items-center animate-fade-in z-20 w-full max-w-sm px-4">
           <div className="w-24 h-24 rounded-full overflow-hidden mb-6 border-4 border-emerald-500 shadow-2xl">
              <img src={selectedProfile.avatar} alt={selectedProfile.name} className="w-full h-full object-cover" />
           </div>
           
           <h3 className="text-xl text-zinc-300 mb-6">
             Olá, <span className="text-emerald-400 font-bold capitalize">{selectedProfile.name}</span>!
             <br/>Digite a senha para entrar.
           </h3>

           <form onSubmit={handlePinSubmit} className="w-full relative">
             <input
               autoFocus
               type="password"
               value={pin}
               onChange={(e) => {
                 setPin(e.target.value);
                 setError('');
               }}
               placeholder="Senha (123)"
               className="w-full bg-zinc-900 border border-zinc-700 text-center text-white text-2xl tracking-widest rounded-md py-4 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition"
               maxLength={4}
             />
             
             {error && (
               <p className="text-red-500 text-sm mt-2 text-center font-medium animate-pulse">
                 {error}
               </p>
             )}

             <div className="flex gap-3 mt-6">
               <button 
                 type="button" 
                 onClick={cancelSelection}
                 className="flex-1 py-3 border border-zinc-600 text-zinc-400 hover:text-white hover:border-white rounded-md transition font-bold uppercase text-xs"
               >
                 Voltar
               </button>
               <button 
                 type="submit"
                 disabled={!pin} 
                 className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md transition font-bold uppercase text-xs flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
               >
                 Entrar <ArrowRight size={16} />
               </button>
             </div>
           </form>
        </div>
      )}
    </div>
  );
};
