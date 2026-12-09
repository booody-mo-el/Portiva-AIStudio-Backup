import React, { createContext, useContext, useEffect, useState } from 'react';
import { getPreference, setPreference } from '../db/portfolioDb';
import { TRANSLATIONS, UILanguage } from '../i18n/translations';
import { ThemeMode } from '../types/portfolio';

interface StudioContextValue {
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  language: UILanguage;
  setLanguage: (lang: UILanguage) => void;
  toggleLanguage: () => void;
  t: (typeof TRANSLATIONS)['en'] | (typeof TRANSLATIONS)['ar'];
  isRtl: boolean;
}

const StudioContext = createContext<StudioContextValue | null>(null);

export function StudioProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>('light');
  const [language, setLanguageState] = useState<UILanguage>('en');

  useEffect(() => {
    let active = true;
    (async () => {
      const savedTheme = await getPreference('ui_theme', 'light');
      const savedLang = await getPreference('ui_lang', 'en');
      if (!active) return;
      if (savedTheme === 'dark' || savedTheme === 'light') {
        setThemeState(savedTheme);
      }
      if (savedLang === 'en' || savedLang === 'ar') {
        setLanguageState(savedLang);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = language;
    root.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  const setTheme = (mode: ThemeMode) => {
    setThemeState(mode);
    void setPreference('ui_theme', mode);
  };

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const setLanguage = (lang: UILanguage) => {
    setLanguageState(lang);
    void setPreference('ui_lang', lang);
  };

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'ar' : 'en');
  };

  return (
    <StudioContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        language,
        setLanguage,
        toggleLanguage,
        t: TRANSLATIONS[language],
        isRtl: language === 'ar',
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}

export function useStudio() {
  const ctx = useContext(StudioContext);
  if (!ctx) {
    throw new Error('useStudio must be used inside StudioProvider');
  }
  return ctx;
}
