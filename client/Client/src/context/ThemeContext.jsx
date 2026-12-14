import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import PropTypes from 'prop-types';

// ─── Theme registry ───────────────────────────────────────────────────────────
// Each entry is what gets written to data-theme on <html>.
// The preview swatches are used in the admin theme picker UI.
export const THEMES = [
  {
    id:          'obsidian',
    name:        'Midnight',
    description: 'Electric indigo + cyan. Deep space, premium tech.',
    swatches:    ['#04040C', '#6366F1', '#06B6D4'],
    primaryHex:  '#6366F1',
    accentHex:   '#06B6D4',
    gradient:    'from-indigo-500 to-cyan-400',
  },
  {
    id:          'arctic',
    name:        'Ocean Blue',
    description: 'Sky blue + cyan. Fresh, limitless, serene.',
    swatches:    ['#02090E', '#0EA5E9', '#06B6D4'],
    primaryHex:  '#0EA5E9',
    accentHex:   '#06B6D4',
    gradient:    'from-sky-400 to-cyan-400',
  },
  {
    id:          'purplehaze',
    name:        'Purple Haze',
    description: 'Vibrant purple + hot pink. Bold and editorial.',
    swatches:    ['#08040D', '#A855F7', '#EC4899'],
    primaryHex:  '#A855F7',
    accentHex:   '#EC4899',
    gradient:    'from-purple-500 to-pink-500',
  },
  {
    id:          'emerald',
    name:        'Emerald',
    description: 'Vibrant emerald + teal. Fresh, premium, natural.',
    swatches:    ['#02100A', '#04A06C', '#14B8A6'],
    primaryHex:  '#04A06C',
    accentHex:   '#14B8A6',
    gradient:    'from-emerald-500 to-teal-400',
  },
  {
    id:          'crimson',
    name:        'Sunset',
    description: 'Warm orange + coral. Golden hour energy.',
    swatches:    ['#0C0502', '#F97316', '#EF4444'],
    primaryHex:  '#F97316',
    accentHex:   '#EF4444',
    gradient:    'from-orange-500 to-red-500',
  },
  {
    id:          'auric',
    name:        'Rose Gold',
    description: 'Rose + warm gold on deep dark. Luxurious boldness.',
    swatches:    ['#0E0507', '#F43F5E', '#FBBF24'],
    primaryHex:  '#F43F5E',
    accentHex:   '#FBBF24',
    gradient:    'from-rose-500 to-amber-400',
  },
];

// ─── Storage keys ─────────────────────────────────────────────────────────────
const PLATFORM_THEME_KEY = 'crsm_platform_theme'; // admin-controlled, same for all users
const USER_MODE_KEY       = 'crsm_color_mode';     // per-user: 'light' | 'dark'

// ─── Context ──────────────────────────────────────────────────────────────────
const ThemeContext = createContext(null);

// ─── Helpers ──────────────────────────────────────────────────────────────────
const getSystemMode = () =>
  window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

const applyToDOM = (themeId, mode) => {
  const root = document.documentElement;
  root.setAttribute('data-theme', themeId);
  root.setAttribute('data-mode',  mode);
};

// ─── Provider ─────────────────────────────────────────────────────────────────
export const ThemeProvider = ({ children }) => {
  // ── Color theme (platform-wide, admin changes this) ──────────────────────
  const [colorTheme, setColorThemeState] = useState(() => {
    return localStorage.getItem(PLATFORM_THEME_KEY) || 'obsidian';
  });

  // ── Mode (per-user, anyone can toggle) ───────────────────────────────────
  const [mode, setModeState] = useState(() => {
    return localStorage.getItem(USER_MODE_KEY) || getSystemMode();
  });

  // ── Apply to DOM whenever either changes ─────────────────────────────────
  useEffect(() => {
    applyToDOM(colorTheme, mode);
  }, [colorTheme, mode]);

  // ── Listen for system preference changes (only when user hasn't overridden) ─
  useEffect(() => {
    const stored = localStorage.getItem(USER_MODE_KEY);
    if (stored) return; // user has an explicit preference, don't follow system

    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e) => setModeState(e.matches ? 'dark' : 'light');
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // ── Public API ────────────────────────────────────────────────────────────

  /** Toggle between dark and light. Any user can call this. */
  const toggleMode = useCallback(() => {
    setModeState(prev => {
      const next = prev === 'dark' ? 'light' : 'dark';
      localStorage.setItem(USER_MODE_KEY, next);
      return next;
    });
  }, []);

  /** Explicitly set mode. Any user can call this. */
  const setMode = useCallback((newMode) => {
    if (newMode !== 'dark' && newMode !== 'light') return;
    localStorage.setItem(USER_MODE_KEY, newMode);
    setModeState(newMode);
  }, []);

  /**
   * Set the platform color theme.
   * Caller is responsible for gating this to admin users.
   * Later phases will also persist this via API so all users pick it up.
   */
  const setPlatformTheme = useCallback((themeId) => {
    const valid = THEMES.find(t => t.id === themeId);
    if (!valid) return;
    localStorage.setItem(PLATFORM_THEME_KEY, themeId);
    setColorThemeState(themeId);
  }, []);

  // ── Derived ───────────────────────────────────────────────────────────────
  const isDark        = mode === 'dark';
  const activeTheme   = THEMES.find(t => t.id === colorTheme) || THEMES[0];

  const value = {
    colorTheme,       // 'obsidian' | 'arctic' | 'crimson' | 'emerald' | 'auric'
    mode,             // 'dark' | 'light'
    isDark,           // boolean shorthand
    activeTheme,      // full theme object from THEMES registry
    themes: THEMES,   // all themes for the picker UI
    toggleMode,       // () => void
    setMode,          // (mode: 'dark'|'light') => void
    setPlatformTheme, // (themeId: string) => void  — admin only
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

ThemeProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

// ─── Consumer hook ────────────────────────────────────────────────────────────
export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside <ThemeProvider>');
  }
  return ctx;
};

export default ThemeContext;
