import { SYSTEM_DARK_QUERY, THEME_STORAGE_KEY, THEMES, type Theme } from '@/config/theme';

// No browser access at import time: the server layout imports `themeInitScript`.

export function isTheme(value: unknown): value is Theme {
  return THEMES.includes(value as Theme);
}

/** The saved choice, or null to follow the system. Storage throws when blocked (Safari private mode, disabled site data). */
export function readStoredTheme(): Theme | null {
  let value: string | null;
  try {
    value = localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return null;
  }
  return isTheme(value) ? value : null;
}

export function storeTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Blocked storage: the choice lasts for this page only.
  }
}

export function systemTheme(): Theme {
  return window.matchMedia(SYSTEM_DARK_QUERY).matches ? 'dark' : 'light';
}

export function activeTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
}

/**
 * Inline `<head>` script that sets `<html data-theme>` before first paint: the saved choice,
 * else the system setting. Keep it dependency-free; it runs before any bundle loads.
 */
export const themeInitScript = `(function(){var t;try{t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})}catch(e){}if(t!=="light"&&t!=="dark"){t=window.matchMedia&&window.matchMedia(${JSON.stringify(SYSTEM_DARK_QUERY)}).matches?"dark":"light"}document.documentElement.setAttribute("data-theme",t)})();`;
