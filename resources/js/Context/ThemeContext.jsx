import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);

function getInitialTheme() {
  if (typeof window === 'undefined') return 'dark';
  const stored = localStorage.getItem('theme');
  if (stored === 'dark' || stored === 'light') return stored;
  if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
  return 'light';
}

export function applySchoolBrandColor(hex) {
  if (typeof document === 'undefined' || !hex) return;
  const clean = /^#[0-9A-Fa-f]{6}$/.test(hex) ? hex : '#1B5E4B';
  const root = document.documentElement;
  root.style.setProperty('--midrak-brand', clean);
}

export function ThemeProvider({ children, initialBrandColor = '#1B5E4B' }) {
  const [theme, setTheme] = useState(getInitialTheme);
  const [brandColor, setBrandColorState] = useState(initialBrandColor);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    applySchoolBrandColor(brandColor);
  }, [brandColor]);

  const setBrandColor = (hex) => {
    setBrandColorState(hex);
    applySchoolBrandColor(hex);
  };

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      const root = document.documentElement;
      if (next === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
      localStorage.setItem('theme', next);
      return next;
    });
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, brandColor, setBrandColor }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
