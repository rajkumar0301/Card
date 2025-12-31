
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Share2, Trash2, Calendar, Copy } from 'lucide-react';
import { Theme } from '../types';

interface SavedCardsProps {
  onBack: () => void;
  theme: Theme;
}

const SavedCards: React.FC<SavedCardsProps> = ({ onBack, theme }) => {
  const [cards, setCards] = useState<any[]>([]);
  const isDark = theme === 'dark';

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('saved_cards') || '[]');
    setCards(saved);
  }, []);

  const deleteCard = (id: number) => {
    const updated = cards.filter(c => c.id !== id);
    setCards(updated);
    localStorage.setItem('saved_cards', JSON.stringify(updated));
  };

  const handleShare = async (card: any) => {
    const shareData: ShareData = {
      title: 'Greeting Card Designer',
      text: `Check out this amazing card I created with Card Maker!`,
    };

    const currentUrl = window.location.href;
    if (currentUrl.startsWith('http')) {
      shareData.url = currentUrl;
    }

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        throw new Error('Web Share API not supported');
      }
    } catch (error) {
      console.warn('Sharing failed, falling back to clipboard:', error);
      const shareText = `${shareData.text}${shareData.url ? ' ' + shareData.url : ''}`;
      try {
        await navigator.clipboard.writeText(shareText);
        alert("Share info copied to clipboard!");
      } catch (clipboardError) {
        alert("Sharing is not available on this device.");
      }
    }
  };

  return (
    <div className={`flex flex-col h-full transition-colors duration-500 ${
      isDark ? 'bg-slate-950' : 'bg-slate-50'
    }`}>
      <div className={`sticky top-0 z-10 p-4 border-b flex items-center justify-between transition-colors duration-500 backdrop-blur-md ${
        isDark ? 'bg-slate-950/80 border-slate-800' : 'bg-white/80 border-slate-200 shadow-sm'
      }`}>
        <div className="flex items-center gap-4">
          <button onClick={onBack} className={`p-2 rounded-full transition-colors ${
            isDark ? 'hover:bg-slate-800 text-white' : 'hover:bg-slate-100 text-slate-900'
          }`}>
            <ArrowLeft size={24} />
          </button>
          <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>My Gallery</h2>
        </div>
        <span className="text-[10px] font-bold text-amber-500 bg-amber-500/10 px-2 py-1 rounded-full uppercase tracking-tighter">
          {cards.length} Designs
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
        {cards.length === 0 ? (
          <div className={`flex flex-col items-center justify-center h-full opacity-30 text-center px-8 ${
            isDark ? 'text-white' : 'text-slate-900'
          }`}>
            <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-4 ${
              isDark ? 'bg-slate-800' : 'bg-slate-200'
            }`}>
              <Calendar size={48} />
            </div>
            <p className="text-lg font-medium">No cards yet</p>
            <p className="text-sm">Start creating some magic with Card Maker!</p>
          </div>
        ) : (
          cards.map((card, idx) => (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className={`rounded-2xl overflow-hidden border shadow-2xl group transition-all duration-300 ${
                isDark ? 'bg-slate-900 border-white/5' : 'bg-white border-slate-200 shadow-lg hover:shadow-xl'
              }`}
            >
              <div className="flex h-36">
                <div className="w-28 shrink-0 overflow-hidden relative">
                  <img src={card.thumbnail} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-black/20" />
                </div>
                <div className="flex-1 p-4 flex flex-col justify-between">
                  <div>
                    <h3 className={`font-bold text-sm line-clamp-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>Custom Greeting Card</h3>
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-500 mt-1 font-medium">
                      <Calendar size={10} />
                      {card.date}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleShare(card)}
                      className="flex-1 bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 p-2 rounded-xl flex items-center justify-center gap-2 text-xs font-black transition-all active:scale-95 shadow-md shadow-amber-500/10"
                    >
                      <Share2 size={14} /> Share
                    </button>
                    <button 
                      onClick={() => deleteCard(card.id)}
                      className={`p-2.5 rounded-xl transition-all border ${
                        isDark 
                          ? 'bg-slate-800 text-red-400 hover:bg-red-500 hover:text-white border-white/5' 
                          : 'bg-slate-50 text-red-500 hover:bg-red-500 hover:text-white border-slate-200 shadow-sm'
                      }`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
      
      {cards.length > 0 && (
        <div className="p-4 text-center opacity-30">
          <p className={`text-[10px] uppercase tracking-widest font-bold ${isDark ? 'text-white' : 'text-slate-500'}`}>End of Gallery</p>
        </div>
      )}
    </div>
  );
};

export default SavedCards;
