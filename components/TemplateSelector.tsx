
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, Search, Sparkles, Filter, 
  ChevronDown, X, Grid, LayoutList
} from 'lucide-react';
import { CardTemplate, Theme, TemplateCategory } from '../types';
import { TEMPLATES_DB } from '../data/templates';

interface TemplateSelectorProps {
  onSelect: (template: CardTemplate) => void;
  onBack: () => void;
  theme: Theme;
  initialCategory?: TemplateCategory;
}

const CATEGORIES: TemplateCategory[] = [
  'Birthday', 'Wedding', 'Business', 'Festival', 
  'Sale', 'Thank You', 'Invitation', 'Minimalist', 'Blank Frames'
];

const TemplateSelector: React.FC<TemplateSelectorProps> = ({ onSelect, onBack, theme, initialCategory }) => {
  const [activeCategory, setActiveCategory] = useState<TemplateCategory | 'All'>(initialCategory || 'All');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const isDark = theme === 'dark';

  const filteredTemplates = TEMPLATES_DB.filter(t => {
    const matchesCategory = activeCategory === 'All' || t.category === activeCategory;
    const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className={`flex flex-col h-full transition-colors duration-500 ${
      isDark ? 'bg-slate-950' : 'bg-slate-50'
    }`}>
      {/* Search Header */}
      <div className={`pt-12 px-4 pb-4 border-b transition-colors ${
        isDark ? 'bg-slate-950/90 border-white/5' : 'bg-white/90 border-slate-200'
      } backdrop-blur-xl sticky top-0 z-20`}>
        <div className="flex items-center gap-4 mb-4">
          <button onClick={onBack} className={`p-2 rounded-full ${isDark ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-900'}`}>
            <ArrowLeft size={22} />
          </button>
          <div className="flex-1">
            <h2 className="text-lg font-black tracking-tight">{activeCategory === 'All' ? 'Templates' : activeCategory}</h2>
            <p className="text-[10px] text-amber-500 font-black uppercase tracking-widest">{filteredTemplates.length} Available</p>
          </div>
          <button onClick={() => setViewMode(v => v === 'grid' ? 'list' : 'grid')} className={`p-2 rounded-xl ${isDark ? 'bg-slate-900' : 'bg-slate-100'}`}>
            {viewMode === 'grid' ? <LayoutList size={20} /> : <Grid size={20} />}
          </button>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
          <input 
            type="text"
            placeholder={`Search ${activeCategory.toLowerCase()} designs...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full rounded-2xl py-3 pl-10 pr-4 text-sm transition-colors border focus:outline-none focus:border-amber-500/50 ${
              isDark ? 'bg-slate-900 border-slate-800 text-white placeholder:text-slate-600' : 'bg-white border-slate-200 shadow-sm'
            }`}
          />
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar py-3">
          <button
            onClick={() => setActiveCategory('All')}
            className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
              activeCategory === 'All' 
                ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20' 
                : isDark ? 'bg-slate-900 text-slate-500 border border-white/5' : 'bg-white text-slate-400 border border-slate-200'
            }`}
          >
            All
          </button>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all ${
                activeCategory === cat 
                  ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20' 
                  : isDark ? 'bg-slate-900 text-slate-500 border border-white/5' : 'bg-white text-slate-400 border border-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className={`flex-1 overflow-y-auto p-4 no-scrollbar pb-24 ${
        viewMode === 'grid' ? 'grid grid-cols-2 gap-4' : 'flex flex-col gap-4'
      }`}>
        {filteredTemplates.map((template, idx) => (
          <motion.div
            key={template.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.02 }}
            onClick={() => onSelect(template)}
            className="group relative cursor-pointer"
          >
            <div className={`aspect-[3/4.5] rounded-3xl overflow-hidden shadow-xl border-2 transition-all duration-300 ${
              isDark ? 'border-transparent group-hover:border-amber-500 bg-slate-900' : 'border-white group-hover:border-amber-500 bg-white'
            }`}>
              <img 
                src={template.thumbnail} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                <p className="text-[11px] font-black text-white uppercase tracking-tight truncate">{template.name}</p>
                <div className="flex items-center gap-1 mt-1">
                  <span className="text-[8px] text-amber-500 font-black uppercase">{template.category}</span>
                </div>
              </div>
            </div>
            {template.isPremium && (
              <div className="absolute top-3 left-3 bg-gradient-to-r from-amber-400 to-orange-500 text-[8px] font-black text-black px-2 py-0.5 rounded-full shadow-lg uppercase">Premium</div>
            )}
          </motion.div>
        ))}

        {filteredTemplates.length === 0 && (
          <div className={`col-span-2 py-32 text-center opacity-30 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            <Sparkles className="mx-auto mb-4" size={48} />
            <p className="text-lg font-black uppercase tracking-widest">No Matches</p>
            <p className="text-xs">Try a different category or search term</p>
          </div>
        )}
      </div>

      <div className={`fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t pointer-events-none text-center ${
        isDark ? 'from-slate-950' : 'from-slate-100'
      }`}>
        <span className={`text-[8px] font-black uppercase tracking-[0.4em] px-6 py-2 rounded-full border backdrop-blur-md shadow-xl ${
          isDark ? 'bg-slate-950/80 text-slate-500 border-white/5' : 'bg-white/80 text-slate-400 border-slate-200'
        }`}>Unlimited Pro Access</span>
      </div>
    </div>
  );
};

export default TemplateSelector;
