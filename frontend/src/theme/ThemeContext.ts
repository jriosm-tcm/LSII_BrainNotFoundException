import { createContext, useContext } from 'react';

export type Theme = 'dark' | 'light';
export const THEME_KEY = 'protube.theme';
export const ThemeContext = createContext<{ theme: Theme; toggleTheme: () => void } | null>(null);

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('ThemeProvider is required');
  return value;
}
