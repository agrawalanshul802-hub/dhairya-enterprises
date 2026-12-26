import { useEffect, useState } from 'react';

export const THEME_STORAGE_KEY = 'de_theme_v1';

const LIGHT_THEME_COLOR = '#641c34';
const DARK_THEME_COLOR = '#14100f';

const listeners = new Set();
let listenersBound = false;

function readStoredTheme() {
  if (typeof window === 'undefined') return null;
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
  } catch {
    // Ignore storage access errors (private browsing / restricted contexts)
  }
  return null;
}

function getSystemTheme() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 'light';
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function readDomTheme() {
  if (typeof document === 'undefined') return null;
  const attr = document.documentElement.getAttribute('data-theme');
  return attr === 'light' || attr === 'dark' ? attr : null;
}

export function getTheme() {
  return readStoredTheme() || getSystemTheme();
}

let currentTheme = readStoredTheme() || readDomTheme() || getSystemTheme();

export function applyTheme(theme) {
  const resolved = theme === 'dark' ? 'dark' : 'light';
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.setAttribute('data-theme', resolved);
    root.style.colorScheme = resolved;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', resolved === 'dark' ? DARK_THEME_COLOR : LIGHT_THEME_COLOR);
    }
  }
  currentTheme = resolved;
  return resolved;
}

function notifyListeners(theme) {
  listeners.forEach(listener => {
    try {
      listener(theme);
    } catch {
      // Keep notifying remaining listeners
    }
  });
}

function ensureGlobalListeners() {
  if (listenersBound || typeof window === 'undefined') return;
  listenersBound = true;

  window.addEventListener('storage', event => {
    if (event.key === THEME_STORAGE_KEY || event.key === null) {
      const prev = currentTheme;
      const next = applyTheme(getTheme());
      if (next !== prev) {
        notifyListeners(next);
      }
    }
  });

  if (typeof window.matchMedia === 'function') {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleMediaChange = event => {
      if (readStoredTheme() !== null) return;
      const prev = currentTheme;
      const next = applyTheme(event.matches ? 'dark' : 'light');
      if (next !== prev) {
        notifyListeners(next);
      }
    };
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', handleMediaChange);
    } else if (typeof mediaQuery.addListener === 'function') {
      mediaQuery.addListener(handleMediaChange);
    }
  }
}

export function setTheme(theme) {
  const resolved = theme === 'dark' ? 'dark' : 'light';
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, resolved);
    } catch {
      // Ignore storage access errors
    }
  }
  applyTheme(resolved);
  notifyListeners(resolved);
  return resolved;
}

export function toggleTheme() {
  const active = readStoredTheme() || currentTheme || readDomTheme() || getSystemTheme();
  return setTheme(active === 'dark' ? 'light' : 'dark');
}

export function useTheme() {
  const [theme, setLocalTheme] = useState(() => readStoredTheme() || currentTheme);

  useEffect(() => {
    ensureGlobalListeners();
    const synced = applyTheme(readStoredTheme() || currentTheme);
    setLocalTheme(synced);

    const handleUpdate = nextTheme => {
      setLocalTheme(nextTheme);
    };
    listeners.add(handleUpdate);
    return () => {
      listeners.delete(handleUpdate);
    };
  }, []);

  return {
    theme,
    setTheme,
    toggleTheme
  };
}
