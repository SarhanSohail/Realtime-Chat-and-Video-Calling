import { useEffect, useState } from "react";

const STORAGE_KEY = "talkly-theme";
export const LIGHT_THEME = "talkly";
export const DARK_THEME = "talklyDark";

function getInitialTheme() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === LIGHT_THEME || stored === DARK_THEME) return stored;

  const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
  return prefersDark ? DARK_THEME : LIGHT_THEME;
}

export function useTheme() {
  const [theme, setThemeState] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  function setTheme(newTheme) {
    localStorage.setItem(STORAGE_KEY, newTheme);
    setThemeState(newTheme);
  }

  function toggleTheme() {
    setTheme(theme === DARK_THEME ? LIGHT_THEME : DARK_THEME);
  }

  return { theme, setTheme, toggleTheme, isDark: theme === DARK_THEME };
}
