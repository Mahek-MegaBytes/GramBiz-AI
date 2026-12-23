
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Theme = "light" | "dark";
export type Palette = "navy";
type ThemePreference = Theme | "system";

interface ThemeContextValue {
  theme: Theme;
  palette: Palette;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  setPalette: (palette: Palette) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(
  undefined,
);

const THEME_PREFERENCE_KEY = "grambiz-theme-preference";

function getInitialPreference(): ThemePreference {
  try {
    const saved = localStorage.getItem(THEME_PREFERENCE_KEY);

    if (saved === "light" || saved === "dark") {
      return saved;
    }

    // Clear any legacy "system" entry so first-time visitors see Light mode.
    if (saved) {
      localStorage.removeItem(THEME_PREFERENCE_KEY);
    }
  } catch {
    // Fall back to the default light theme.
  }

  return "light";
}

function getSystemTheme(): Theme {
  if (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  ) {
    return "dark";
  }

  return "light";
}

function getInitialPalette(): Palette {
  return "navy";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreference] = useState<ThemePreference>(
    getInitialPreference,
  );

  const [systemTheme, setSystemTheme] = useState<Theme>(
    getSystemTheme,
  );

  const [palette, setPalette] = useState<Palette>(
    getInitialPalette,
  );

  // Follow operating system changes while System is selected.
  useEffect(() => {
    const mediaQuery = window.matchMedia(
      "(prefers-color-scheme: dark)",
    );

    const handleChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? "dark" : "light");
    };

    setSystemTheme(mediaQuery.matches ? "dark" : "light");

    mediaQuery.addEventListener("change", handleChange);

    return () => {
      mediaQuery.removeEventListener("change", handleChange);
    };
  }, []);

  const theme: Theme =
    preference === "system" ? systemTheme : preference;

  // Apply the selected theme and persist manual preferences.
  useEffect(() => {
    const root = document.documentElement;

    root.dataset.theme = theme;
    root.dataset.palette = palette;
    root.style.colorScheme = theme;

    try {
      if (preference === "system") {
        localStorage.removeItem(THEME_PREFERENCE_KEY);
      } else {
        localStorage.setItem(THEME_PREFERENCE_KEY, preference);
      }

      localStorage.setItem("grambiz-palette", palette);
    } catch {
      // Theme switching still works without browser storage.
    }
  }, [theme, preference, palette]);

  const setTheme = useCallback((nextTheme: Theme) => {
    setPreference(nextTheme);
  }, []);

  const toggleTheme = useCallback(() => {
    setPreference(theme === "light" ? "dark" : "light");
  }, [theme]);

  const value = useMemo(
    () => ({
      theme,
      palette,
      setTheme,
      toggleTheme,
      setPalette,
    }),
    [theme, palette, setTheme, toggleTheme],
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }

  return context;
}
