
import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Splash from './components/Splash';
import Home from './components/Home';
import TemplateSelector from './components/TemplateSelector';
import Editor from './components/Editor';
import SavedCards from './components/SavedCards';
import { Screen, CardTemplate, Theme, TemplateCategory } from './types';

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>('SPLASH');
  const [selectedTemplate, setSelectedTemplate] = useState<CardTemplate | null>(null);
  const [initialCategory, setInitialCategory] = useState<TemplateCategory | undefined>(undefined);
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('app_theme');
    return (saved as Theme) || 'light';
  });

  useEffect(() => {
    localStorage.setItem('app_theme', theme);
  }, [theme]);

  useEffect(() => {
    if (currentScreen === 'SPLASH') {
      const timer = setTimeout(() => {
        setCurrentScreen('HOME');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [currentScreen]);

  const handleTemplateSelect = (template: CardTemplate) => {
    setSelectedTemplate(template);
    setCurrentScreen('EDITOR');
  };

  const navigateTo = (screen: Screen) => {
    if (screen !== 'TEMPLATES') setInitialCategory(undefined);
    setCurrentScreen(screen);
  };

  const handleSelectCategory = (cat: TemplateCategory) => {
    setInitialCategory(cat);
    setCurrentScreen('TEMPLATES');
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const themeClasses = theme === 'dark' 
    ? 'bg-slate-950 text-white' 
    : 'bg-white text-slate-900';

  return (
    <div className={`relative w-full h-[100dvh] transition-colors duration-500 overflow-hidden max-w-md mx-auto shadow-2xl ${themeClasses}`}>
      <AnimatePresence mode="wait">
        {currentScreen === 'SPLASH' && (
          <motion.div
            key="splash"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50"
          >
            <Splash theme={theme} />
          </motion.div>
        )}

        {currentScreen === 'HOME' && (
          <motion.div
            key="home"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="absolute inset-0"
          >
            <Home 
              onStart={() => navigateTo('TEMPLATES')} 
              onSaved={() => navigateTo('SAVED')}
              onSelectCategory={handleSelectCategory}
              theme={theme}
              onToggleTheme={toggleTheme}
            />
          </motion.div>
        )}

        {currentScreen === 'TEMPLATES' && (
          <motion.div
            key="templates"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="absolute inset-0"
          >
            <TemplateSelector 
              onSelect={handleTemplateSelect} 
              onBack={() => navigateTo('HOME')} 
              theme={theme}
              initialCategory={initialCategory}
            />
          </motion.div>
        )}

        {currentScreen === 'EDITOR' && (
          <motion.div
            key="editor"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            className="absolute inset-0"
          >
            {selectedTemplate && (
              <Editor 
                template={selectedTemplate} 
                onBack={() => navigateTo('TEMPLATES')}
                onSaveComplete={() => navigateTo('SAVED')}
                theme={theme}
              />
            )}
          </motion.div>
        )}

        {currentScreen === 'SAVED' && (
          <motion.div
            key="saved"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute inset-0"
          >
            <SavedCards onBack={() => navigateTo('HOME')} theme={theme} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
