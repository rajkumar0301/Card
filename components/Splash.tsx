
import React from 'react';
import { motion } from 'framer-motion';
import { Theme } from '../types';

interface SplashProps {
  theme: Theme;
}

const Splash: React.FC<SplashProps> = ({ theme }) => {
  const isDark = theme === 'dark';

  return (
    <div className={`flex flex-col items-center justify-center h-full relative overflow-hidden transition-colors duration-700 ${
      isDark 
        ? 'bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900' 
        : 'bg-gradient-to-b from-slate-50 via-amber-50 to-slate-100'
    }`}>
      {/* Background Fireworks simulation */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ scale: 0, opacity: 0 }}
            animate={{
              scale: [0, 1.2, 0.8],
              opacity: [0, 1, 0],
              x: Math.random() * 400 - 200,
              y: Math.random() * 600 - 300,
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              delay: i * 0.2,
            }}
            className="absolute w-2 h-2 rounded-full"
            style={{
              backgroundColor: isDark 
                ? ['#fbbf24', '#f87171', '#60a5fa', '#a78bfa'][i % 4]
                : ['#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6'][i % 4],
              boxShadow: isDark ? '0 0 20px 5px currentColor' : '0 0 10px 2px currentColor'
            }}
          />
        ))}
      </div>

      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1, type: 'spring' }}
        className="z-10 text-center"
      >
        <div className={`w-32 h-32 rounded-3xl flex items-center justify-center shadow-2xl mx-auto mb-6 rotate-12 ${
          isDark ? 'bg-amber-400' : 'bg-white border-4 border-amber-400'
        }`}>
          <span className="text-6xl">🎇</span>
        </div>
        <h1 className={`text-5xl font-serif-heading font-bold tracking-tighter mb-2 ${
          isDark ? 'text-amber-100' : 'text-slate-900'
        }`}>
          CARD MAKER
        </h1>
        <p className="text-lg font-festive text-amber-500">Special 2026 Edition</p>
      </motion.div>

      <div className="absolute bottom-12 left-0 right-0 text-center">
        <motion.div
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className={`${isDark ? 'text-slate-400' : 'text-slate-500'} text-sm font-medium`}
        >
          Spreading Joy...
        </motion.div>
      </div>
    </div>
  );
};

export default Splash;
