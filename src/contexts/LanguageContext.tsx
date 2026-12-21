import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { syncPushLanguage } from "@/native/push";
import { DICT, LANGS, type Dict, type Lang } from "@/i18n";

interface LanguageContextType {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Dict;
}

const STORAGE_KEY = "alessandro-studio-language";
const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const detect = (): Lang => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY) as Lang | null;
    if (stored && LANGS.includes(stored)) return stored;
  } catch {
    /* localStorage unavailable */
  }
  const browser = (typeof navigator !== "undefined" ? navigator.language.slice(0, 2) : "en") as Lang;
  return LANGS.includes(browser) ? browser : "en";
};

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLangState] = useState<Lang>(detect);

  const setLang = (l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {
      /* ignore */
    }
    document.documentElement.lang = l;
    syncPushLanguage();
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return <LanguageContext.Provider value={{ lang, setLang, t: DICT[lang] }}>{children}</LanguageContext.Provider>;
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within a LanguageProvider");
  return ctx;
};
