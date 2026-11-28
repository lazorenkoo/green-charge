import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

type Language = 'en' | 'pl';
const languageKey = 'green-charge-language';
const LanguageContext = createContext<{
  language: Language;
  setLanguage: (language: Language) => void;
}>({ language: 'en', setLanguage: () => {} });

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() =>
    localStorage.getItem(languageKey) === 'pl' ? 'pl' : 'en',
  );

  useEffect(() => {
    document.documentElement.lang = language;
    localStorage.setItem(languageKey, language);
  }, [language]);

  return <LanguageContext.Provider value={{ language, setLanguage }}>
    {children}
  </LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
