
'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { translations, TranslationKey } from '@/lib/i18n';

type Language = 'en' | 'ar';

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: TranslationKey) => string;
  isClient: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>('ar');
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const storedLang = localStorage.getItem('language') as Language | null;
    if (storedLang && ['en', 'ar'].includes(storedLang)) {
      setLanguageState(storedLang);
    } else {
      // Default to 'ar' if no preference is stored or detected
      setLanguageState('ar');
    }
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    if (typeof window !== 'undefined') {
        localStorage.setItem('language', lang);
    }
  }, []);
  
  useEffect(() => {
    if (isClient) {
        document.documentElement.lang = language;
        document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    }
  }, [language, isClient]);

  const t = useCallback((key: TranslationKey): string => {
    // On the server, always default to 'ar' to ensure consistency.
    // The client will re-render with the correct language after hydration.
    const langToUse = isClient ? language : 'ar';
    return translations[langToUse]?.[key] || translations['en']?.[key] || key;
  }, [language, isClient]);

  const value = { language, setLanguage, t, isClient };

  return (
    <LanguageContext.Provider value={value}>
        {children}
    </LanguageContext.Provider>
  );
}

export function useTranslation() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useTranslation must be used within a LanguageProvider');
  }
  return context;
}
