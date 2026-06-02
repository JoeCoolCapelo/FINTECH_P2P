/**
 * ThemeContext.js
 * Gestion du mode Dark / Light pour toute l'application.
 * Utilisation : const { theme, isDark, toggleTheme } = useContext(ThemeContext)
 */

import React, { createContext, useState, useContext } from 'react';

// ─── Palette de couleurs ────────────────────────────────────────────────────

const LIGHT_THEME = {
  // Fonds
  background: '#F0F4FF',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  card: '#FFFFFF',

  // Textes
  text: '#0D1B2A',
  textSecondary: '#4A5568',
  textMuted: '#A0AEC0',
  textOnPrimary: '#FFFFFF',

  // Marque
  primary: '#007AFF',
  primaryDark: '#005FCC',
  primaryLight: '#E8F1FF',
  accent: '#00C896',
  accentLight: '#E0FAF4',

  // Danger / Succès
  danger: '#FF3B30',
  dangerLight: '#FFF0EF',
  success: '#34C759',
  successLight: '#EDFFF3',
  warning: '#FF9500',
  warningLight: '#FFF4E5',

  // Bordures & séparateurs
  border: '#E2E8F0',
  separator: '#EDF2F7',

  // Ombres (utilisées en shadowColor)
  shadow: '#000000',

  // Graphiques / KPI
  kpiBackground: '#007AFF',
  kpiText: '#FFFFFF',
};

const DARK_THEME = {
  // Fonds
  background: '#0D1117',
  surface: '#161B22',
  surfaceElevated: '#1C2333',
  card: '#1C2333',

  // Textes
  text: '#E6EDF3',
  textSecondary: '#8B949E',
  textMuted: '#484F58',
  textOnPrimary: '#FFFFFF',

  // Marque
  primary: '#58A6FF',
  primaryDark: '#1F6FEB',
  primaryLight: '#1A2740',
  accent: '#3FB950',
  accentLight: '#1A3028',

  // Danger / Succès
  danger: '#F85149',
  dangerLight: '#2D1214',
  success: '#3FB950',
  successLight: '#1A3028',
  warning: '#D29922',
  warningLight: '#2D2108',

  // Bordures & séparateurs
  border: '#30363D',
  separator: '#21262D',

  // Ombres
  shadow: '#000000',

  // Graphiques / KPI
  kpiBackground: '#1F6FEB',
  kpiText: '#FFFFFF',
};

// ─── Context ────────────────────────────────────────────────────────────────

export const ThemeContext = createContext({
  theme: LIGHT_THEME,
  isDark: false,
  toggleTheme: () => {},
});

// ─── Provider ───────────────────────────────────────────────────────────────

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(false);

  const toggleTheme = () => setIsDark((prev) => !prev);

  const theme = isDark ? DARK_THEME : LIGHT_THEME;

  return (
    <ThemeContext.Provider value={{ theme, isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// ─── Hook personnalisé ──────────────────────────────────────────────────────

/**
 * useTheme() — hook raccourci pour consommer le ThemeContext
 * Exemple : const { theme, isDark, toggleTheme } = useTheme();
 */
export const useTheme = () => useContext(ThemeContext);
