
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, Type, Image as ImageIcon, 
  Smile, Layers, Trash2, RotateCw, 
  ChevronUp, ChevronDown, Wand2,
  Undo2, Redo2, ArrowUpToLine, ArrowDownToLine, ArrowUp, ArrowDown
} from 'lucide-react';
import { CardTemplate, TextLayer, StickerLayer, PhotoLayer, Theme } from '../types';
import { GoogleGenAI } from "@google/genai";

type UnifiedLayer = 
  | (TextLayer & { type: 'text' }) 
  | (StickerLayer & { type: 'sticker' }) 
  | (PhotoLayer & { type: 'photo' });

interface EditorProps {
  template: CardTemplate;
  onBack: () => void;
  onSaveComplete: () => void;
  theme: Theme;
}

const STICKER_OPTIONS = [
  { emoji: '🎇', name: 'Fireworks' }, { emoji: '🥂', name: 'Cheers' }, 
  { emoji: '🥳', name: 'Party' }, { emoji: '🎈', name: 'Balloon' },
  { emoji: '🎉', name: 'Confetti' }, { emoji: '✨', name: 'Sparkles' },
  { emoji: '🍾', name: 'Champagne' }, { emoji: '🎊', name: 'Popper' },
  { emoji: '🌟', name: 'Star' }, { emoji: '🎁', name: 'Gift' },
  { emoji: '🧸', name: 'Bear' }, { emoji: '🔥', name: 'Flame' },
  { emoji: '🗓️', name: 'Date' }, { emoji: '🍷', name: 'Wine' },
];

const FONT_OPTIONS = [
  { name: 'Modern', class: 'font-sans' },
  { name: 'Elegant', class: 'font-serif-heading' },
  { name: 'Festive', class: 'font-festive' },
  { name: 'Comic', class: 'font-comic' },
  { name: 'Handwritten', class: 'font-handwritten' },
];

const COLORS = [
  '#ffffff', '#000000', '#fbbf24', '#f87171', 
  '#60a5fa', '#a78bfa', '#4ade80', '#f472b6',
  '#ffd700', '#c0c0c0', '#ff4500'
];

const Editor: React.FC<EditorProps> = ({ template, onBack, onSaveComplete, theme }) => {
  const [layers, setLayers] = useState<UnifiedLayer[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'PHOTO' | 'TEXT' | 'STICKER' | 'LAYERS' | null>(null);
  const [textSubTab, setTextSubTab] = useState<'STYLE' | 'EFFECTS'>('STYLE');
  const [aiLoading, setAiLoading] = useState(false);
  
  const [history, setHistory] = useState<UnifiedLayer[][]>([[]]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const canvasRef = useRef<HTMLDivElement>(null);
  const isDark = theme === 'dark';

  const recordHistory = useCallback((newLayers: UnifiedLayer[]) => {
    setHistory(prev => {
      const currentHistory = prev.slice(0, historyIndex + 1);
      const updatedHistory = [...currentHistory, JSON.parse(JSON.stringify(newLayers))];
      if (updatedHistory.length > 50) updatedHistory.shift();
      return updatedHistory;
    });
    setHistoryIndex(prev => Math.min(prev + 1, 49));
  }, [historyIndex]);

  const undo = () => {
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      setLayers(JSON.parse(JSON.stringify(history[prevIndex])));
      setHistoryIndex(prevIndex);
      setSelectedId(null);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      setLayers(JSON.parse(JSON.stringify(history[nextIndex])));
      setHistoryIndex(nextIndex);
      setSelectedId(null);
    }
  };

  const generateAiQuote = async () => {
    setAiLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: "Generate a short, powerful 1-sentence New Year greeting for 2026 for a card. No hashtags.",
      });
      const quote = response.text || "Happy New Year 2026!";
      addText(quote.trim().replace(/"/g, ''));
    } catch (error) {
      addText("Wishing you a year full of magic!");
    } finally {
      setAiLoading(false);
    }
  };

  const addText = (initialText = "Happy New Year!") => {
    const newLayer: UnifiedLayer = {
      type: 'text',
      id: `text-${Date.now()}`,
      text: initialText, fontSize: 28, color: '#fbbf24', fontFamily: 'font-festive',
      x: 50, y: 150, rotation: 0, outlineColor: 'transparent', outlineWidth: 0,
      gradientEnabled: false, gradientColor2: '#f87171', curvature: 0
    };
    const nextLayers = [...layers, newLayer];
    setLayers(nextLayers);
    recordHistory(nextLayers);
    setSelectedId(newLayer.id);
    setActiveTab('TEXT');
  };

  const addSticker = (emoji: string) => {
    const newLayer: UnifiedLayer = {
      type: 'sticker',
      id: `sticker-${Date.now()}`,
      imageUrl: emoji, x: 100, y: 100, size: 60, rotation: 0
    };
    const nextLayers = [...layers, newLayer];
    setLayers(nextLayers);
    recordHistory(nextLayers);
    setSelectedId(newLayer.id);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const newLayer: UnifiedLayer = {
          type: 'photo',
          id: `photo-${Date.now()}`, imageUrl: ev.target?.result as string,
          x: 40, y: 80, scale: 1, rotation: 0
        };
        const nextLayers = [...layers, newLayer];
        setLayers(nextLayers);
        recordHistory(nextLayers);
        setSelectedId(newLayer.id);
      };
      reader.readAsDataURL(file);
    }
  };

  const deleteSelected = () => {
    if (!selectedId) return;
    const nextLayers = layers.filter(l => l.id !== selectedId);
    setLayers(nextLayers);
    recordHistory(nextLayers);
    setSelectedId(null);
  };

  const updateLayer = (id: string, updates: Partial<any>, commitHistory = false) => {
    const nextLayers = layers.map(l => l.id === id ? { ...l, ...updates } : l);
    setLayers(nextLayers);
    if (commitHistory) recordHistory(nextLayers);
  };

  const reorderLayer = (direction: 'front' | 'back' | 'forward' | 'backward') => {
    if (!selectedId) return;
    const index = layers.findIndex(l => l.id === selectedId);
    if (index === -1) return;

    let nextLayers = [...layers];
    const item = nextLayers.splice(index, 1)[0];

    switch (direction) {
      case 'front':
        nextLayers.push(item);
        break;
      case 'back':
        nextLayers.unshift(item);
        break;
      case 'forward':
        nextLayers.splice(Math.min(index + 1, layers.length - 1), 0, item);
        break;
      case 'backward':
        nextLayers.splice(Math.max(index - 1, 0), 0, item);
        break;
    }

    setLayers(nextLayers);
    recordHistory(nextLayers);
  };

  const saveCard = () => {
    const currentCards = JSON.parse(localStorage.getItem('saved_cards') || '[]');
    localStorage.setItem('saved_cards', JSON.stringify([{
      id: Date.now(), templateId: template.id, thumbnail: template.thumbnail, date: new Date().toLocaleDateString()
    }, ...currentCards]));
    onSaveComplete();
  };

  const selectedLayer = layers.find(l => l.id === selectedId);

  const CurvedText = ({ layer }: { layer: TextLayer }) => {
    const midX = 150, midY = 75, curve = layer.curvature;
    const path = `M 10,${midY} Q ${midX},${midY - curve} 290,${midY}`;
    const font = layer.fontFamily === 'font-festive' ? "'Great Vibes', cursive" :
                 layer.fontFamily === 'font-serif-heading' ? "'Playfair Display', serif" :
                 layer.fontFamily === 'font-comic' ? 'Bangers, cursive' :
                 layer.fontFamily === 'font-handwritten' ? "'Dancing Script', cursive" : 'sans-serif';

    return (
      <svg width="300" height="150" className="overflow-visible pointer-events-none">
        <defs>
          <linearGradient id={`grad-${layer.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={layer.color} />
            <stop offset="100%" stopColor={layer.gradientColor2} />
          </linearGradient>
          <path id={`path-${layer.id}`} d={path} fill="none" />
        </defs>
        <text style={{ fontSize: layer.fontSize, fill: layer.gradientEnabled ? `url(#grad-${layer.id})` : layer.color, stroke: layer.outlineColor !== 'transparent' ? layer.outlineColor : 'none', strokeWidth: layer.outlineWidth, paintOrder: 'stroke fill', fontFamily: font }}>
          <textPath href={`#path-${layer.id}`} startOffset="50%" textAnchor="middle">{layer.text}</textPath>
        </text>
      </svg>
    );
  };

  return (
    <div className={`flex flex-col h-full overflow-hidden transition-colors duration-500 ${
      isDark ? 'bg-slate-900' : 'bg-slate-50'
    }`}>
      <div className={`p-4 flex items-center justify-between border-b transition-colors duration-500 ${
        isDark ? 'border-white/10 bg-slate-950' : 'border-slate-200 bg-white'
      } z-20`}>
        <div className="flex items-center gap-1">
          <button onClick={onBack} className={`p-2 rounded-full mr-1 ${isDark ? 'bg-white/5' : 'bg-slate-100'}`}><ArrowLeft size={18} /></button>
          <div className={`flex rounded-lg p-1 ${isDark ? 'bg-slate-900' : 'bg-slate-100'}`}>
            <button onClick={undo} disabled={historyIndex <= 0} className={`p-1.5 rounded-md ${historyIndex > 0 ? (isDark ? 'text-white' : 'text-slate-900') : 'text-slate-400 opacity-30'}`}><Undo2 size={18} /></button>
            <button onClick={redo} disabled={historyIndex < history.length - 1} className={`p-1.5 rounded-md ${historyIndex < history.length - 1 ? (isDark ? 'text-white' : 'text-slate-900') : 'text-slate-400 opacity-30'}`}><Redo2 size={18} /></button>
          </div>
        </div>
        <h3 className="text-[10px] font-black uppercase tracking-widest text-amber-500">Studio Editor</h3>
        <button onClick={saveCard} className="bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 px-5 py-2 rounded-full font-bold text-sm shadow-lg active:scale-95 transition-transform">Save</button>
      </div>

      <div className={`flex-1 relative flex items-center justify-center p-4 transition-colors duration-500 ${
        isDark ? 'bg-slate-950/50' : 'bg-slate-100'
      } overflow-hidden`}>
        <div ref={canvasRef} className={`relative aspect-[2/3] w-full max-w-[320px] rounded-lg shadow-2xl overflow-hidden transition-colors ${
          isDark ? 'bg-slate-800' : 'bg-white'
        }`} onClick={() => setSelectedId(null)}>
          <img src={template.backgroundUrl} className="absolute inset-0 w-full h-full object-cover opacity-60 pointer-events-none" />
          
          {layers.map(layer => {
            if (layer.type === 'photo') return (
              <motion.div key={layer.id} drag dragMomentum={false} onDrag={(e, info) => updateLayer(layer.id, { x: layer.x + info.delta.x, y: layer.y + info.delta.y })} onTap={() => setSelectedId(layer.id)} className={`absolute cursor-move overflow-hidden ${selectedId === layer.id ? 'ring-2 ring-amber-500 z-10' : ''}`} style={{ left: layer.x, top: layer.y, rotate: layer.rotation, width: 150 * layer.scale }}>
                <img src={layer.imageUrl} className="w-full h-auto block pointer-events-none" />
              </motion.div>
            );
            if (layer.type === 'sticker') return (
              <motion.div key={layer.id} drag dragMomentum={false} onDrag={(e, info) => updateLayer(layer.id, { x: layer.x + info.delta.x, y: layer.y + info.delta.y })} onTap={() => setSelectedId(layer.id)} className={`absolute cursor-move select-none flex items-center justify-center ${selectedId === layer.id ? 'ring-2 ring-amber-500 rounded z-10' : ''}`} style={{ left: layer.x, top: layer.y, rotate: layer.rotation, fontSize: layer.size }}>
                {layer.imageUrl}
              </motion.div>
            );
            if (layer.type === 'text') return (
              <motion.div key={layer.id} drag dragMomentum={false} onDrag={(e, info) => updateLayer(layer.id, { x: layer.x + info.delta.x, y: layer.y + info.delta.y })} onDragEnd={() => updateLayer(layer.id, {}, true)} onTap={() => setSelectedId(layer.id)} className={`absolute cursor-move select-none flex items-center justify-center ${selectedId === layer.id ? 'z-10' : ''}`} style={{ left: layer.x - 150, top: layer.y - 75, rotate: layer.rotation, width: 300, height: 150 }}>
                <div className={selectedId === layer.id ? 'border-2 border-dashed border-amber-500/50 rounded-lg p-1' : ''}><CurvedText layer={layer} /></div>
              </motion.div>
            );
            return null;
          })}
        </div>
      </div>

      <AnimatePresence>
        {selectedId && (
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} className={`px-4 py-3 flex justify-between items-center gap-4 border-t shadow-2xl transition-colors ${
            isDark ? 'bg-slate-950 border-white/5' : 'bg-white border-slate-200'
          }`}>
            <div className="flex gap-3">
              <button onClick={() => updateLayer(selectedId, { rotation: (selectedLayer?.rotation || 0) + 15 }, true)} className={`p-2 rounded-xl transition-colors ${
                isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'
              }`}><RotateCw size={18} /></button>
              {selectedLayer?.type === 'text' && (
                <div className={`flex rounded-xl p-1 gap-1 ${isDark ? 'bg-slate-900' : 'bg-slate-100'}`}>
                  <button onClick={() => updateLayer(selectedId, { fontSize: Math.max(8, (selectedLayer as TextLayer).fontSize - 2) }, true)} className="p-1.5 text-slate-400"><ChevronDown size={18} /></button>
                  <span className="flex items-center px-2 text-xs font-bold text-amber-500">{(selectedLayer as TextLayer).fontSize}</span>
                  <button onClick={() => updateLayer(selectedId, { fontSize: (selectedLayer as TextLayer).fontSize + 2 }, true)} className="p-1.5 text-slate-400"><ChevronUp size={18} /></button>
                </div>
              )}
              {selectedLayer?.type === 'sticker' && (
                <div className={`flex rounded-xl p-1 gap-1 ${isDark ? 'bg-slate-900' : 'bg-slate-100'}`}>
                  <button onClick={() => updateLayer(selectedId, { size: Math.max(10, (selectedLayer as StickerLayer).size - 5) })} className="p-1.5 text-slate-400"><ChevronDown size={18} /></button>
                  <span className="flex items-center px-2 text-xs font-bold text-amber-500">{(selectedLayer as StickerLayer).size}</span>
                  <button onClick={() => updateLayer(selectedId, { size: (selectedLayer as StickerLayer).size + 5 })} className="p-1.5 text-slate-400"><ChevronUp size={18} /></button>
                </div>
              )}
            </div>
            <button onClick={deleteSelected} className="p-2.5 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-colors"><Trash2 size={20} /></button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className={`pb-8 pt-4 border-t transition-colors duration-500 ${
        isDark ? 'bg-slate-950 border-white/5' : 'bg-white border-slate-200'
      }`}>
        <AnimatePresence>
          {activeTab === 'TEXT' && selectedLayer?.type === 'text' && (
            <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="px-4 mb-4 overflow-hidden flex flex-col gap-4">
              <div className={`flex p-1 rounded-xl ${isDark ? 'bg-slate-900' : 'bg-slate-100'}`}>
                {['STYLE', 'EFFECTS'].map(tab => (
                  <button key={tab} onClick={() => setTextSubTab(tab as any)} className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${textSubTab === tab ? 'bg-amber-500 text-slate-950 shadow-md' : 'text-slate-400'}`}>{tab}</button>
                ))}
              </div>
              {textSubTab === 'STYLE' ? (
                <div className="flex flex-col gap-4">
                  <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
                    {FONT_OPTIONS.map(f => (<button key={f.name} onClick={() => updateLayer(selectedId!, { fontFamily: f.class }, true)} className={`px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap border transition-all ${(selectedLayer as TextLayer).fontFamily === f.class ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-md' : isDark ? 'bg-slate-800 text-slate-300 border-white/5' : 'bg-white text-slate-600 border-slate-200 shadow-sm'} ${f.class}`}>{f.name}</button>))}
                  </div>
                  <div className="flex gap-3 overflow-x-auto no-scrollbar py-1">
                    {COLORS.map(c => (<button key={c} onClick={() => updateLayer(selectedId!, { color: c }, true)} className={`w-9 h-9 rounded-full border-2 shrink-0 shadow-sm ${(selectedLayer as TextLayer).color === c ? (isDark ? 'border-white scale-110' : 'border-slate-400 scale-110') : 'border-transparent opacity-80'}`} style={{ backgroundColor: c }} />))}
                  </div>
                  <input type="text" value={(selectedLayer as TextLayer).text || ''} onChange={(e) => updateLayer(selectedId!, { text: e.target.value })} onBlur={() => updateLayer(selectedId!, {}, true)} className={`border rounded-lg px-3 py-2 text-sm font-bold focus:outline-none transition-colors ${isDark ? 'bg-slate-900 border-white/10 text-amber-500' : 'bg-slate-50 border-slate-200 text-amber-600'}`} />
                </div>
              ) : (
                <div className="flex flex-col gap-5 py-2">
                  <div className="flex flex-col gap-2">
                    <span className={`text-[10px] font-bold uppercase ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Outline Thickness</span>
                    <input type="range" min="0" max="10" step="0.5" value={(selectedLayer as TextLayer).outlineWidth || 0} onChange={(e) => updateLayer(selectedId!, { outlineWidth: parseFloat(e.target.value) })} onMouseUp={() => updateLayer(selectedId!, {}, true)} className="w-full accent-amber-500 h-1.5" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <span className={`text-[10px] font-bold uppercase ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Curvature (Arc)</span>
                    <input type="range" min="-100" max="100" step="5" value={(selectedLayer as TextLayer).curvature || 0} onChange={(e) => updateLayer(selectedId!, { curvature: parseInt(e.target.value) })} onMouseUp={() => updateLayer(selectedId!, {}, true)} className="w-full accent-amber-500 h-1.5" />
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'STICKER' && (
            <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="px-4 mb-6 overflow-hidden">
              <div className="grid grid-cols-7 gap-3 py-2">
                {STICKER_OPTIONS.map(s => (
                  <button key={s.name} onClick={() => addSticker(s.emoji)} className={`w-10 h-10 flex items-center justify-center text-2xl rounded-xl hover:scale-110 active:scale-90 transition-transform ${isDark ? 'bg-slate-900' : 'bg-slate-100 shadow-sm'}`}>{s.emoji}</button>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'LAYERS' && (
            <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="px-4 mb-6 overflow-hidden flex flex-col gap-4">
              {selectedId && (
                <div className={`flex items-center justify-around p-2 rounded-xl ${isDark ? 'bg-slate-900/50' : 'bg-slate-100'}`}>
                  <button onClick={() => reorderLayer('back')} title="Send to Back" className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-200'}`}>
                    <ArrowDownToLine size={20} className="text-amber-500" />
                    <span className="text-[8px] font-bold uppercase">Back</span>
                  </button>
                  <button onClick={() => reorderLayer('backward')} title="Send Backward" className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-200'}`}>
                    <ArrowDown size={20} className="text-amber-500" />
                    <span className="text-[8px] font-bold uppercase">Lower</span>
                  </button>
                  <button onClick={() => reorderLayer('forward')} title="Bring Forward" className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-200'}`}>
                    <ArrowUp size={20} className="text-amber-500" />
                    <span className="text-[8px] font-bold uppercase">Raise</span>
                  </button>
                  <button onClick={() => reorderLayer('front')} title="Bring to Front" className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-slate-800' : 'hover:bg-slate-200'}`}>
                    <ArrowUpToLine size={20} className="text-amber-500" />
                    <span className="text-[8px] font-bold uppercase">Front</span>
                  </button>
                </div>
              )}
              
              <div className="max-h-40 overflow-y-auto no-scrollbar space-y-2">
                {[...layers].reverse().map((layer: any) => (
                  <button key={layer.id} onClick={() => setSelectedId(layer.id)} className={`w-full flex items-center gap-3 p-2 rounded-lg text-left transition-all border ${selectedId === layer.id ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-md' : isDark ? 'bg-slate-900 text-slate-400 border-slate-800' : 'bg-slate-50 text-slate-600 border-slate-200 shadow-sm'}`}>
                    <div className="w-8 h-8 flex items-center justify-center bg-black/10 rounded">
                      {layer.type === 'text' ? <Type size={14} /> : layer.type === 'photo' ? <ImageIcon size={14} /> : <span>{layer.imageUrl}</span>}
                    </div>
                    <span className="text-xs font-bold truncate">{layer.text || (layer.type === 'photo' ? 'Photo' : 'Sticker')}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex justify-around items-center px-2">
          <label className="flex flex-col items-center gap-1 cursor-pointer group">
            <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            <div className={`p-3 rounded-2xl transition-all ${activeTab === 'PHOTO' ? 'bg-amber-500 text-slate-950 shadow-lg' : isDark ? 'text-slate-400' : 'text-slate-500 bg-slate-100 group-hover:bg-slate-200'}`}><ImageIcon size={22} /></div>
            <span className={`text-[10px] font-bold uppercase tracking-tighter transition-colors ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Photo</span>
          </label>
          <button onClick={() => { setActiveTab(activeTab === 'TEXT' ? null : 'TEXT'); if(!selectedId || selectedLayer?.type !== 'text') addText(); }} className="flex flex-col items-center gap-1 group">
            <div className={`p-3 rounded-2xl transition-all ${activeTab === 'TEXT' ? 'bg-amber-500 text-slate-950 shadow-lg' : isDark ? 'text-slate-400' : 'text-slate-500 bg-slate-100 group-hover:bg-slate-200'}`}><Type size={22} /></div>
            <span className={`text-[10px] font-bold uppercase tracking-tighter transition-colors ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Text</span>
          </button>
          <button onClick={generateAiQuote} disabled={aiLoading} className="flex flex-col items-center gap-1 relative group">
            <div className={`p-4 rounded-full -mt-8 bg-gradient-to-tr from-amber-500 to-orange-500 shadow-xl transition-transform active:scale-90 ${aiLoading ? 'animate-pulse' : ''}`}><Wand2 size={26} className="text-white" /></div>
            <span className="text-[10px] font-black uppercase text-amber-500 mt-1">AI 2026</span>
          </button>
          <button onClick={() => setActiveTab(activeTab === 'STICKER' ? null : 'STICKER')} className="flex flex-col items-center gap-1 group">
            <div className={`p-3 rounded-2xl transition-all ${activeTab === 'STICKER' ? 'bg-amber-500 text-slate-950 shadow-lg' : isDark ? 'text-slate-400' : 'text-slate-500 bg-slate-100 group-hover:bg-slate-200'}`}><Smile size={22} /></div>
            <span className={`text-[10px] font-bold uppercase tracking-tighter transition-colors ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Decor</span>
          </button>
          <button onClick={() => setActiveTab(activeTab === 'LAYERS' ? null : 'LAYERS')} className="flex flex-col items-center gap-1 group">
            <div className={`p-3 rounded-2xl transition-all ${activeTab === 'LAYERS' ? 'bg-amber-500 text-slate-950 shadow-lg' : isDark ? 'text-slate-400' : 'text-slate-500 bg-slate-100 group-hover:bg-slate-200'}`}><Layers size={22} /></div>
            <span className={`text-[10px] font-bold uppercase tracking-tighter transition-colors ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>Layers</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Editor;
