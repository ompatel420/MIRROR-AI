/**
 * Infiniq — Theme Context
 * Manages the two color themes:
 *   'graphite' — Graphite Gray + Purple
 *   'pure-black' — Pure Black + Purple
 *
 * Sets data-theme on <html> so CSS vars cascade correctly.
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

type Theme = 'graphite' | 'pure-black';

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (t: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const STORAGE_KEY = 'infiniq-theme';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return (stored === 'graphite' || stored === 'pure-black') ? stored : 'graphite';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  const setTheme = useCallback((t: Theme) => setThemeState(t), []);
  const toggleTheme = useCallback(() => setThemeState(prev => prev === 'graphite' ? 'pure-black' : 'graphite'), []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}
