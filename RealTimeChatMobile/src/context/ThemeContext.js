import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { darkColors, lightColors } from '../styles/colors';
import { getThemePreference, saveThemePreference } from '../services/storageService';

export const ThemeContext = createContext({
  isDark: false,
  colors: lightColors,
  toggleTheme: () => {},
});

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    let mounted = true;
    getThemePreference().then((savedDark) => {
      if (mounted && savedDark) {
        setIsDark(true);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      saveThemePreference(next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      isDark,
      colors: isDark ? darkColors : lightColors,
      toggleTheme,
    }),
    [isDark, toggleTheme]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
