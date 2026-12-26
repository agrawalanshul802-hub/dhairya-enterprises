import { DEFAULT_PRODUCTS, DEFAULT_SETTINGS } from '../data/catalog.js';
import { isPlainObject, isValidProduct } from '../utils/export.js';

export const STORAGE_KEYS = {
  products: 'de_products_v2',
  settings: 'de_settings_v2',
  leads: 'de_leads_v1',
  cart: 'de_cart_v1',
  wish: 'de_wish_v1',
  lang: 'de_lang_v1'
};

export function loadJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function saveJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota / privacy mode errors
  }
}

export function loadProducts() {
  const stored = loadJSON(STORAGE_KEYS.products, null);
  if (Array.isArray(stored)) {
    return stored.filter(isValidProduct);
  }
  return [];
}

export function saveProducts(products) {
  saveJSON(STORAGE_KEYS.products, products);
}

export function loadSettings() {
  const stored = loadJSON(STORAGE_KEYS.settings, null);
  const merged = { ...DEFAULT_SETTINGS, ...(isPlainObject(stored) ? stored : {}) };
  // Never persist raw legacy plaintext PIN
  if ('pin' in merged) {
    delete merged.pin;
  }
  return merged;
}

export function saveSettings(settings) {
  saveJSON(STORAGE_KEYS.settings, settings);
}

export function loadLeads() {
  const stored = loadJSON(STORAGE_KEYS.leads, []);
  return Array.isArray(stored) ? stored.filter(l => isPlainObject(l) && typeof l.text === 'string') : [];
}

export function saveLeads(leads) {
  saveJSON(STORAGE_KEYS.leads, leads);
}

export function loadCart() {
  const stored = loadJSON(STORAGE_KEYS.cart, {});
  if (!isPlainObject(stored)) return {};
  const clean = {};
  for (const [k, v] of Object.entries(stored)) {
    if (isPlainObject(v) && typeof v.id === 'string' && v.id.trim() && Number(v.qty) > 0) {
      clean[k] = v;
    }
  }
  return clean;
}

export function saveCart(cart) {
  saveJSON(STORAGE_KEYS.cart, cart);
}

export function loadWishlist() {
  const stored = loadJSON(STORAGE_KEYS.wish, []);
  return Array.isArray(stored) ? stored.filter(id => typeof id === 'string' && id.trim()) : [];
}

export function saveWishlist(wishIds) {
  saveJSON(STORAGE_KEYS.wish, [...wishIds]);
}

export function loadLang() {
  const stored = loadJSON(STORAGE_KEYS.lang, 'en');
  return stored === 'hi' ? 'hi' : 'en';
}

export function saveLang(lang) {
  saveJSON(STORAGE_KEYS.lang, lang === 'hi' ? 'hi' : 'en');
}
