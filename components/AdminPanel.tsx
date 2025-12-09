import React, { useState, useEffect } from 'react';
import { databaseService } from '../services/databaseService';
import { geminiService } from '../services/geminiService';
import { DashboardStats, Movie } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Sparkles, Save, Upload, LayoutDashboard } from 'lucide-react';

interface AdminPanelProps {
  onBack: () => void;
  view: 'DASHBOARD' | 'UPLOAD';
  onChangeView: (v: 'DASHBOARD' | 'UPLOAD') => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ onBack, view, onChangeView }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  
  // Upload Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Drama');
  const [description, setDescription] = useState('');
  const [videoUrl, setVideoUrl] = useState('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    databaseService.getStats().then(setStats);
  }, []);

  const handleGenerateDescription = async () => {
    if (!title) return alert('Por favor, insira um título primeiro');
    setIsGenerating(true);
    const desc = await geminiService.generateDescription(title, category);
    setDescription(desc);
    setIsGenerating(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newMovie: Movie = {
      id: Date.now().toString(),
      title,
      description,
      category,
      videoUrl, // Will map to hls_url
      thumbnailUrl: `https://picsum.photos/seed/${title.replace(/\s/g,'')}/800/450`, // Will map to poster_url
      duration: 600,
      releaseYear: 2024,
      maturityRating: '12+',
      type: 'movie'
    };
    try {
      await databaseService.addMovie(newMovie);
      alert('Filme adicionado com sucesso!');
      setTitle('');
      setDescription('');
    } catch (error) {
      console.error(error);
      alert('Erro ao adicionar. Verifique o console.');
    }
  };

  // Mock Data for Charts
  const trafficData = [
    { name: '00:00', users: 400 },
    { name: '04:00', users: 100 },
    { name: '08:00', users: 800 },
    { name: '12:00', users: 1500 },
    { name: '16:00', users: 2000 },
    { name: '20:00', users: 3800 },
    { name: '23:59', users: 1200 },
  ];

  return (
    <div className="w-full max-w-7xl mx-auto pb-12">
      {/* Admin Nav */}
      <div className="flex items-center justify-between mb-8 pt-4">
        <h1 className="text-3xl font-bold text-white flex items-center gap-2">
          <span className="w-3 h-8 bg-emerald-500 rounded-sm"></span> Painel Administrativo
        </h1>
        <div className="flex gap-4">
          <button 
            onClick={() => onChangeView('DASHBOARD')}
            className={`px-4 py-2 rounded-md flex items-center gap-2 transition font-medium ${view === 'DASHBOARD' ? 'bg-emerald-600 text-white' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'}`}
          >
            <LayoutDashboard size={18} /> Visão Geral
          </button>
          <button 
            onClick={() => onChangeView('UPLOAD')}
            className={`px-4 py-2 rounded-md flex items-center gap-2 transition font-medium ${view === 'UPLOAD' ? 'bg-emerald-600 text-white' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'}`}
          >
            <Upload size={18} /> Cadastrar Título
          </button>
        </div>
      </div>

      {view === 'DASHBOARD' && stats && (
        <div className="space-y-8 animate-fade-in">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-zinc-900 p-6 rounded-lg border border-zinc-800 shadow-lg">
              <p className="text-zinc-400 text-xs uppercase font-bold tracking-wider">Total de Usuários</p>
              <h3 className="text-3xl font-bold text-white mt-2">{stats.totalUsers.toLocaleString()}</h3>
            </div>
            <div className="bg-zinc-900 p-6 rounded-lg border border-zinc-800 shadow-lg">
              <p className="text-zinc-400 text-xs uppercase font-bold tracking-wider">Streams Ativos</p>
              <h3 className="text-3xl font-bold text-emerald-400 mt-2">{stats.activeStreams}</h3>
            </div>
            <div className="bg-zinc-900 p-6 rounded-lg border border-zinc-800 shadow-lg">
              <p className="text-zinc-400 text-xs uppercase font-bold tracking-wider">Tráfego (GB)</p>
              <h3 className="text-3xl font-bold text-blue-400 mt-2">{stats.bandwidthUsedGB}</h3>
            </div>
            <div className="bg-zinc-900 p-6 rounded-lg border border-zinc-800 shadow-lg">
              <p className="text-zinc-400 text-xs uppercase font-bold tracking-wider">Custo Mensal</p>
              <h3 className="text-3xl font-bold text-amber-400 mt-2">R$ {stats.monthlyCost.toFixed(2)}</h3>
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-zinc-900 p-6 rounded-lg border border-zinc-800 h-[400px] shadow-lg">
              <h3 className="text-lg font-bold mb-6 text-zinc-200">Tráfego em Tempo Real (24h)</h3>
              <ResponsiveContainer width="100%" height="85%">
                <LineChart data={trafficData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                  <XAxis dataKey="name" stroke="#52525b" tick={{fontSize: 12}} />
                  <YAxis stroke="#52525b" tick={{fontSize: 12}} />
                  <Tooltip contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '4px' }} />
                  <Legend />
                  <Line type="monotone" dataKey="users" stroke="#10b981" strokeWidth={3} activeDot={{ r: 6, fill: "#10b981" }} dot={{fill: "#10b981"}} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-zinc-900 p-6 rounded-lg border border-zinc-800 h-[400px] shadow-lg">
              <h3 className="text-lg font-bold mb-6 text-zinc-200">Popularidade por Gênero</h3>
              <ResponsiveContainer width="100%" height="85%">
                <BarChart data={[
                  { name: 'Ação', value: 4000 },
                  { name: 'Doc', value: 3000 },
                  { name: 'Drama', value: 2000 },
                  { name: 'Comédia', value: 2780 },
                  { name: 'Indie', value: 1890 },
                ]}>
                   <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis dataKey="name" stroke="#52525b" tick={{fontSize: 12}} />
                  <YAxis stroke="#52525b" tick={{fontSize: 12}} />
                  <Tooltip cursor={{fill: '#27272a'}} contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '4px' }} />
                  <Bar dataKey="value" fill="#059669" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {view === 'UPLOAD' && (
        <div className="bg-zinc-900 p-8 rounded-lg border border-zinc-800 max-w-2xl mx-auto animate-fade-in shadow-2xl">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-white">
            <Upload className="text-emerald-500" /> Ingestão de Conteúdo
          </h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2">Título do Filme</label>
              <input 
                type="text" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-md p-3 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition"
                placeholder="Ex: Bacurau"
                required
              />
            </div>

            <div>
               <label className="block text-sm font-medium text-zinc-400 mb-2">Gênero</label>
               <select 
                 value={category}
                 onChange={(e) => setCategory(e.target.value)}
                 className="w-full bg-zinc-950 border border-zinc-700 rounded-md p-3 text-white focus:outline-none focus:border-emerald-500 transition"
               >
                 <option>Ação</option>
                 <option>Ficção Científica</option>
                 <option>Drama</option>
                 <option>Comédia</option>
                 <option>Documentário</option>
                 <option>Terror</option>
                 <option>Regional</option>
               </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2 flex justify-between items-center">
                <span>Sinopse</span>
                <button 
                  type="button"
                  onClick={handleGenerateDescription}
                  disabled={isGenerating}
                  className="text-xs text-emerald-400 flex items-center gap-1 hover:text-emerald-300 transition disabled:opacity-50"
                >
                  <Sparkles size={12} /> {isGenerating ? 'Gerando...' : 'Criar com IA'}
                </button>
              </label>
              <textarea 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-md p-3 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 min-h-[120px] transition"
                placeholder="Descrição da obra..."
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-2">URL do Vídeo (.mp4)</label>
              <input 
                type="url" 
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-md p-3 text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition"
                placeholder="https://..."
                required
              />
              <p className="text-xs text-zinc-500 mt-1">Link direto do arquivo MP4 (Supabase Storage)</p>
            </div>

            <button 
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-md transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/20"
            >
              <Save size={18} /> Publicar no Catálogo
            </button>
          </form>
        </div>
      )}
    </div>
  );
};