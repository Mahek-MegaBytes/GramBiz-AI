import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { en } from "./locales/en";
import { gu } from "./locales/gu";
import { hi } from "./locales/hi";
import type { LanguageMeta, Locale, TranslationDictionary } from "./types";

export const LANGUAGE_STORAGE_KEY = "grambiz-language-preference";

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  {
    code: "en",
    nativeLabel: "English",
    englishLabel: "English",
    shortLabel: "EN",
    intlLocale: "en-IN",
  },
  {
    code: "hi",
    nativeLabel: "हिन्दी",
    englishLabel: "Hindi",
    shortLabel: "हिं",
    intlLocale: "hi-IN",
  },
  {
    code: "gu",
    nativeLabel: "ગુજરાતી",
    englishLabel: "Gujarati",
    shortLabel: "ગુ",
    intlLocale: "gu-IN",
  },
];

const DICTIONARIES: Record<Locale, TranslationDictionary> = {
  en,
  hi,
  gu,
};

function isSupportedLocale(value: string | null): value is Locale {
  return value === "en" || value === "hi" || value === "gu";
}

function getInitialLocale(): Locale {
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (isSupportedLocale(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage errors and fall back to English.
  }
  return "en";
}

interface LanguageContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: TranslationDictionary;
  languages: LanguageMeta[];
  formatINR: (value: number | null | undefined) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(getInitialLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dataset.locale = locale;
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, locale);
    } catch {
      // Language switching still works without localStorage.
    }
  }, [locale]);

  const setLocale = useCallback((nextLocale: Locale) => {
    setLocaleState(nextLocale);
  }, []);

  const formatINR = useCallback((value: number | null | undefined) => {
    if (value === null || value === undefined || Number.isNaN(value)) {
      return "—";
    }
    return `₹${value.toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    })}`;
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      setLocale,
      t: DICTIONARIES[locale] ?? en,
      languages: SUPPORTED_LANGUAGES,
      formatINR,
    }),
    [locale, setLocale, formatINR],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used inside LanguageProvider");
  }
  return context;
}
