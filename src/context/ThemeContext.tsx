import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

export type ThemeMode = 'light' | 'dark';
export type AppearancePreset = 'theme4' | 'theme5';

interface ThemeContextValue {
  theme: ThemeMode;
  appearancePreset: AppearancePreset;
  setTheme: (theme: ThemeMode) => void;
  setAppearancePreset: (preset: AppearancePreset) => void;
  toggleTheme: () => void;
}

const STORAGE_KEY = 'hebron-appearance-preset';

function readInitialPreset(): AppearancePreset {
  if (typeof window === 'undefined') return 'theme4';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'theme4' || saved === 'theme5') {
      return saved;
    }
  } catch {
    // Ignore storage access errors cleanly.
  }
  return 'theme4';
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [appearancePreset, setAppearancePresetState] =
    useState<AppearancePreset>(readInitialPreset);

  const theme: ThemeMode = appearancePreset === 'theme5' ? 'dark' : 'light';

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = appearancePreset;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, appearancePreset);
    } catch {
      // Ignore storage write errors cleanly.
    }
  }, [appearancePreset, theme]);

  const setAppearancePreset = (preset: AppearancePreset) => {
    setAppearancePresetState(preset);
  };

  const setTheme = (nextTheme: ThemeMode) => {
    setAppearancePresetState(nextTheme === 'dark' ? 'theme5' : 'theme4');
  };

  const toggleTheme = () => {
    setAppearancePresetState((prev) => (prev === 'theme4' ? 'theme5' : 'theme4'));
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        appearancePreset,
        setTheme,
        setAppearancePreset,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
