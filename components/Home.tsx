
import React from 'react';
import { motion } from 'framer-motion';
import { 
  Plus, BookOpen, Share2, Star, Moon, Sun, Search, 
  Sparkles, TrendingUp, ChevronRight, Gift, Heart, Briefcase, Tag 
} from 'lucide-react';
import { Theme, TemplateCategory } from '../types';

interface HomeProps {
  onStart: () => void;
  onSaved: () => void;
  onSelectCategory: (cat: TemplateCategory) => void;
  theme: Theme;
  onToggleTheme: () => void;
}

const CATEGORY_CHIPS: { name: TemplateCategory; icon: React.ReactNode; color: string }[] = [
  { name: 'Birthday', icon: <Gift size={18} />, color: 'bg-pink-500' },
  { name: 'Wedding', icon: <Heart size={18} />, color: 'bg-rose-500' },
  { name: 'Business', icon: <Briefcase size={18} />, color: 'bg-blue-600' },
  { name: 'Sale', icon: <Tag size={18} />, color: 'bg-orange-500' },
  { name: 'Festival', icon: <Sparkles size={18} />, color: 'bg-amber-500' },
];

const FEATURED = [
  { id: 'f1', img: 'https://picsum.photos/seed/feat1/400/300', title: 'Modern Wedding', cat: 'Wedding' },
  { id: 'f2', img: 'https://picsum.photos/seed/feat2/400/300', title: 'Business Minimal', cat: 'Business' },
  { id: 'f3', img: 'https://picsum.photos/seed/feat3/400/300', title: 'Summer Sale', cat: 'Sale' },
];

const Home: React.FC<HomeProps> = ({ onStart, onSaved, onSelectCategory, theme, onToggleTheme }) => {
  const isDark = theme === 'dark';

  return (
    <div className={`flex flex-col h-full transition-colors duration-500 ${
      isDark ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'
    }`}>
      {/* Search Header */}
      <div className={`px-6 pt-14 pb-6 border-b transition-colors ${
        isDark ? 'bg-slate-950/80 border-white/5' : 'bg-white border-slate-200 shadow-sm'
      } backdrop-blur-xl sticky top-0 z-20`}>
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-black tracking-tight">Design Studio</h1>
          <button onClick={onToggleTheme} className={`p-2.5 rounded-2xl ${isDark ? 'bg-slate-900' : 'bg-slate-100'}`}>
            {isDark ? <Sun size={20} className="text-amber-400" /> : <Moon size={20} />}
          </button>
        </div>
        <div className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl border ${
          isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}>
          <Search size={18} className="text-slate-400" />
          <span className="text-slate-400 text-sm font-medium">Search for "Birthday"...</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar pb-24">
        {/* Categories Horizontal */}
        <section className="mt-6">
          <div className="px-6 flex justify-between items-center mb-4">
            <h3 className="text-sm font-black uppercase tracking-widest text-amber-500">Categories</h3>
            <button onClick={onStart} className="text-xs font-bold text-slate-400 flex items-center">
              All <ChevronRight size={14} />
            </button>
          </div>
          <div className="flex gap-4 overflow-x-auto no-scrollbar px-6">
            {CATEGORY_CHIPS.map(cat => (
              <button 
                key={cat.name} 
                onClick={() => onSelectCategory(cat.name)}
                className="flex flex-col items-center gap-2 group shrink-0"
              >
                <div className={`${cat.color} w-16 h-16 rounded-[22px] flex items-center justify-center text-white shadow-lg shadow-black/10 group-active:scale-90 transition-all`}>
                  {cat.icon}
                </div>
                <span className="text-[10px] font-bold uppercase tracking-tight opacity-60">{cat.name}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Create Card Hero */}
        <section className="px-6 mt-8">
          <button 
            onClick={onStart}
            className="w-full relative h-40 rounded-3xl overflow-hidden shadow-2xl group active:scale-[0.98] transition-all"
          >
            <img src="https://picsum.photos/seed/hero/800/400" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent p-6 flex flex-col justify-center">
              <div className="bg-amber-500 w-fit p-2 rounded-xl mb-3"><Plus size={24} className="text-black" /></div>
              <h2 className="text-white text-xl font-black">Create from Blank</h2>
              <p className="text-white/60 text-xs">Start your unique design now</p>
            </div>
          </button>
        </section>

        {/* Featured Selection */}
        <section className="mt-8">
          <div className="px-6 flex items-center gap-2 mb-4">
            <TrendingUp size={16} className="text-amber-500" />
            <h3 className="text-sm font-black uppercase tracking-widest">Trending Designs</h3>
          </div>
          <div className="flex gap-4 overflow-x-auto no-scrollbar px-6 pb-2">
            {FEATURED.map(f => (
              <div key={f.id} className="relative w-48 shrink-0 group cursor-pointer" onClick={onStart}>
                <div className="aspect-[3/4] rounded-2xl overflow-hidden border border-white/10 shadow-xl">
                  <img src={f.img} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent p-4 flex flex-col justify-end">
                    <span className="text-white font-black text-sm">{f.title}</span>
                    <span className="text-amber-400 text-[10px] font-black uppercase tracking-[0.2em]">{f.cat}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Designs Gallery Link */}
        <section className="px-6 mt-8 grid grid-cols-2 gap-4">
          <button onClick={onSaved} className={`p-5 rounded-3xl border flex flex-col items-center gap-3 transition-all active:scale-95 ${
            isDark ? 'bg-slate-900 border-white/5' : 'bg-white border-slate-200 shadow-sm'
          }`}>
            <div className="bg-amber-500/10 p-3 rounded-2xl"><BookOpen className="text-amber-500" /></div>
            <span className="text-xs font-black uppercase tracking-widest">My Designs</span>
          </button>
          <button className={`p-5 rounded-3xl border flex flex-col items-center gap-3 transition-all active:scale-95 ${
            isDark ? 'bg-slate-900 border-white/5' : 'bg-white border-slate-200 shadow-sm'
          }`}>
            <div className="bg-blue-500/10 p-3 rounded-2xl"><Share2 className="text-blue-500" /></div>
            <span className="text-xs font-black uppercase tracking-widest">Share App</span>
          </button>
        </section>
      </div>
    </div>
  );
};

export default Home;
