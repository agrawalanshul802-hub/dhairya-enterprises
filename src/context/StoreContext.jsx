import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_CATEGORIES, DEFAULT_PRODUCTS, DEFAULT_SETTINGS } from '../data/catalog.js';
import { IMG } from '../data/images.js';
import { translate } from '../data/i18n.js';
import {
  loadCart,
  loadLang,
  loadLeads,
  loadProducts,
  loadSettings,
  loadWishlist,
  saveCart,
  saveLang,
  saveLeads,
  saveProducts,
  saveSettings,
  saveWishlist
} from '../services/storage.js';
import {
  fetchPublicCatalog,
  getSupabaseClient,
  getSupabaseSession,
  isSupabaseEnabled,
  submitPublicLead
} from '../services/supabase.js';
import {
  getPhoneForItem,
  openWhatsApp,
  resolveDefaultPrice,
  resolveDefaultVariant
} from '../utils/export.js';

const StoreContext = createContext(null);

function clearOwnerHash() {
  if (typeof window !== 'undefined' && window.location.hash === '#owner') {
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
  }
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(() => loadProducts());
  const [productsLoading, setProductsLoading] = useState(
    () => isSupabaseEnabled() && loadProducts().length === 0
  );
  const [settings, setSettings] = useState(() => loadSettings());
  const [leads, setLeads] = useState(() => loadLeads());
  const [cart, setCart] = useState(() => loadCart());
  const [wishlist, setWishlist] = useState(() => loadWishlist());
  const [lang, setLangState] = useState(() => loadLang());

  const [activeSection, setActiveSectionState] = useState('all');
  const [activeCat, setActiveCat] = useState('All');
  const [onlyPriced, setOnlyPriced] = useState(false);
  const [sortBy, setSortBy] = useState('featured');
  const [searchQuery, setSearchQuery] = useState('');

  const [quickViewId, setQuickViewId] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishOpen, setWishOpen] = useState(false);
  const [ownerOpen, setOwnerOpen] = useState(false);
  const [ownerUnlocked, setOwnerUnlocked] = useState(false);

  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [supabaseSession, setSupabaseSession] = useState(null);

  const toastTimerRef = useRef(null);
  const initialUrlHandledRef = useRef(false);

  // Keep <html lang="en|hi"> synced on mount and change
  useEffect(() => {
    document.documentElement.lang = lang === 'hi' ? 'hi' : 'en';
    saveLang(lang);
  }, [lang]);

  const setLang = useCallback(nextLang => {
    setLangState(nextLang === 'hi' ? 'hi' : 'en');
  }, []);

  const toggleLang = useCallback(() => {
    setLangState(prev => (prev === 'en' ? 'hi' : 'en'));
  }, []);

  const t = useCallback(key => translate(lang, key), [lang]);

  const showToast = useCallback(message => {
    setToastMessage(message);
    setToastVisible(true);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
    }, 2200);
  }, []);

  useEffect(() => () => window.clearTimeout(toastTimerRef.current), []);

  // Optional Supabase initial sync, live Realtime updates, and focus/tab sync
  useEffect(() => {
    const onStorage = e => {
      if (e.key === 'de_products_v2') setProducts(loadProducts());
      if (e.key === 'de_settings_v2') setSettings(loadSettings());
    };
    window.addEventListener('storage', onStorage);

    if (!isSupabaseEnabled()) {
      return () => window.removeEventListener('storage', onStorage);
    }

    let active = true;
    const refreshRemote = () => {
      return fetchPublicCatalog(loadSettings())
        .then(remote => {
          if (!active || !remote) return;
          if (Array.isArray(remote.products)) {
            setProducts(remote.products);
            saveProducts(remote.products);
          }
          if (remote.settings) {
            setSettings(remote.settings);
            saveSettings(remote.settings);
          }
        })
        .finally(() => {
          if (active) setProductsLoading(false);
        });
    };

    refreshRemote();

    const onVisibility = () => {
      if (document.visibilityState === 'visible') refreshRemote();
    };
    window.addEventListener('focus', refreshRemote);
    document.addEventListener('visibilitychange', onVisibility);

    getSupabaseSession().then(session => {
      if (active) setSupabaseSession(session);
    });

    const client = getSupabaseClient();
    const { data: subscription } = client
      ? client.auth.onAuthStateChange((_event, session) => {
          if (active) setSupabaseSession(session);
        })
      : { data: null };

    const realtimeChannel = client
      ? client
          .channel('dhairya-live-catalog')
          .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, refreshRemote)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'settings' }, refreshRemote)
          .subscribe()
      : null;

    return () => {
      active = false;
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', refreshRemote);
      document.removeEventListener('visibilitychange', onVisibility);
      subscription?.subscription?.unsubscribe?.();
      if (client && realtimeChannel) {
        client.removeChannel(realtimeChannel);
      }
    };
  }, []);

  // Initial URL deep link lifecycle: #owner takes precedence over ?item=, checked once
  useEffect(() => {
    if (initialUrlHandledRef.current) return;
    initialUrlHandledRef.current = true;

    if (window.location.hash === '#owner') {
      window.location.replace('/owner.html');
      return;
    }

    const sharedItemId = new URLSearchParams(window.location.search).get('item');
    if (sharedItemId && products.some(p => p.id === sharedItemId)) {
      setQuickViewId(sharedItemId);
    }
  }, [products]);

  // Listen to hashchange for #owner
  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#owner') {
        window.location.replace('/owner.html');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const closeOwner = useCallback(() => {
    setOwnerOpen(false);
    clearOwnerHash();
  }, []);

  const closeAllOverlays = useCallback(() => {
    setQuickViewId(null);
    setCartOpen(false);
    setWishOpen(false);
    setOwnerOpen(false);
    clearOwnerHash();
  }, []);

  const openQuickView = useCallback(
    id => {
      if (!products.some(p => p.id === id)) return;
      setCartOpen(false);
      setWishOpen(false);
      setOwnerOpen(false);
      setQuickViewId(id);
    },
    [products]
  );

  const openCart = useCallback(() => {
    setQuickViewId(null);
    setWishOpen(false);
    setOwnerOpen(false);
    setCartOpen(true);
  }, []);

  const openWish = useCallback(() => {
    setQuickViewId(null);
    setCartOpen(false);
    setOwnerOpen(false);
    setWishOpen(true);
  }, []);

  const openOwner = useCallback(() => {
    setQuickViewId(null);
    setCartOpen(false);
    setWishOpen(false);
    setOwnerOpen(true);
  }, []);

  // Body scroll lock & Escape key handler when any modal/drawer is active
  const hasActiveOverlay = Boolean(quickViewId || cartOpen || wishOpen || ownerOpen);

  useEffect(() => {
    document.body.style.overflow = hasActiveOverlay ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [hasActiveOverlay]);

  useEffect(() => {
    if (!hasActiveOverlay) return undefined;
    const onKeyDown = e => {
      if (e.key === 'Escape') {
        closeAllOverlays();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [hasActiveOverlay, closeAllOverlays]);

  // Persistence sync
  useEffect(() => {
    saveProducts(products);
  }, [products]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveLeads(leads);
  }, [leads]);

  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  useEffect(() => {
    saveWishlist(wishlist);
  }, [wishlist]);

  // Catalog helpers
  const getItem = useCallback(id => products.find(p => p.id === id) || null, [products]);

  const getImgSrc = useCallback(item => {
    if (!item) return IMG[0];
    if (item.customImg) return item.customImg;
    return IMG[item.imgIdx] || IMG[0];
  }, []);

  const setActiveSection = useCallback((section, jumpCat = 'All') => {
    setActiveSectionState(section || 'all');
    setActiveCat(jumpCat || 'All');
  }, []);

  const resetFilters = useCallback(() => {
    setActiveSectionState('all');
    setActiveCat('All');
    setOnlyPriced(false);
    setSearchQuery('');
  }, []);

  const scopedProducts = useMemo(() => {
    if (activeSection === 'all') return products;
    return products.filter(p => p.section === activeSection);
  }, [products, activeSection]);

  const sectionCategories = useMemo(() => {
    const baseCats = DEFAULT_CATEGORIES
      .filter(c => activeSection === 'all' || c.section === activeSection)
      .map(c => c.name);
    const productCats = scopedProducts.map(p => p.category);
    const unique = new Set([...baseCats, ...productCats]);
    return ['All', ...unique];
  }, [activeSection, scopedProducts]);

  // Ensure activeCat stays valid when activeSection changes
  useEffect(() => {
    if (!sectionCategories.includes(activeCat)) {
      setActiveCat('All');
    }
  }, [sectionCategories, activeCat]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let items = scopedProducts.filter(item => {
      if (onlyPriced && !item.price) return false;
      if (activeCat !== 'All' && item.category !== activeCat) return false;
      if (q) {
        const hay = `${item.name} ${item.category} ${item.desc || ''}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      items = [...items].sort((a, b) => (a.price || a.fromPrice || 1e9) - (b.price || b.fromPrice || 1e9));
    } else if (sortBy === 'price-desc') {
      items = [...items].sort((a, b) => (b.price || b.fromPrice || 0) - (a.price || a.fromPrice || 0));
    } else if (sortBy === 'enquiry') {
      items = [...items].sort((a, b) => (!a.price ? -1 : 1) - (!b.price ? -1 : 1));
    }

    return items;
  }, [scopedProducts, onlyPriced, activeCat, searchQuery, sortBy]);

  // Leads & Enquiries
  const logLead = useCallback((type, text, extra = {}) => {
    const entry = {
      id: Date.now(),
      time: new Date().toLocaleString('en-IN'),
      type,
      text
    };
    setLeads(prev => [entry, ...prev].slice(0, 50));

    if (isSupabaseEnabled()) {
      submitPublicLead({
        type,
        customerName: extra.customerName || '',
        customerPhone: extra.customerPhone || '',
        address: extra.address || '',
        message: text,
        estimatedTotal: extra.estimatedTotal || 0
      });
    }
  }, []);

  const clearLeads = useCallback(() => {
    setLeads([]);
    showToast('Order/lead log cleared');
  }, [showToast]);

  const enquireItem = useCallback(
    (id, variantLabel = '') => {
      const item = products.find(p => p.id === id);
      if (!item) return;
      const opt = variantLabel ? ` (${variantLabel})` : '';
      const productUrl = `${window.location.origin}/?item=${encodeURIComponent(item.id)}`;
      const priceLine = item.price
        ? `*Price shown:* ₹${item.price}`
        : item.fromPrice
          ? `*Starting from:* ₹${item.fromPrice}`
          : '*Price:* On enquiry';
      const msg = [
        `Hello ${settings.brandName},`,
        `I would like to enquire about this product:`,
        `*Product:* ${item.name}${opt}`,
        `*Category:* ${item.category}`,
        priceLine,
        `*Product link:* ${productUrl}`,
        ``,
        `Please share availability, latest designs, and delivery details.`
      ].join('\n');
      logLead('Enquiry', msg);
      openWhatsApp(getPhoneForItem(item, settings), msg);
    },
    [products, settings, logLead]
  );

  // Cart actions
  const addToCart = useCallback(
    (id, variantLabel = '', priceOverride = null) => {
      const item = products.find(p => p.id === id);
      if (!item) return;
      const defaultVar = resolveDefaultVariant(item);
      const chosenVariant = variantLabel || (defaultVar ? defaultVar.label : '');
      const price =
        typeof priceOverride === 'number' && priceOverride > 0
          ? priceOverride
          : variantLabel
            ? item.price
            : resolveDefaultPrice(item);
      const cartKey = chosenVariant ? `${id}::${chosenVariant}` : id;

      setCart(prev => {
        const existing = prev[cartKey] || { id, variant: chosenVariant, price, qty: 0 };
        return {
          ...prev,
          [cartKey]: { ...existing, price, qty: existing.qty + 1 }
        };
      });
      showToast(`Added ${item.name}${chosenVariant ? ` (${chosenVariant})` : ''} to cart`);
    },
    [products, showToast]
  );

  const updateCartQty = useCallback((key, delta) => {
    setCart(prev => {
      const existing = prev[key];
      if (!existing) return prev;
      const nextQty = existing.qty + delta;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      }
      return {
        ...prev,
        [key]: { ...existing, qty: nextQty }
      };
    });
  }, []);

  const removeCartItem = useCallback(key => {
    setCart(prev => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart({});
  }, []);

  const cartEntries = useMemo(
    () =>
      Object.entries(cart)
        .filter(([, entry]) => entry && products.some(p => p.id === entry.id))
        .map(([key, entry]) => ({ key, ...entry })),
    [cart, products]
  );

  const cartCount = useMemo(() => cartEntries.reduce((sum, e) => sum + e.qty, 0), [cartEntries]);
  const cartTotal = useMemo(() => cartEntries.reduce((sum, e) => sum + e.price * e.qty, 0), [cartEntries]);

  // Wishlist actions
  const wishlistItems = useMemo(
    () => wishlist.filter(id => products.some(p => p.id === id)),
    [wishlist, products]
  );

  const toggleWishlist = useCallback(
    id => {
      const item = products.find(p => p.id === id);
      setWishlist(prev => {
        if (prev.includes(id)) {
          showToast('Removed from saved items');
          return prev.filter(x => x !== id);
        }
        if (item) showToast(`Saved ${item.name}`);
        return [...prev, id];
      });
    },
    [products, showToast]
  );

  // Owner updates
  const updateProducts = useCallback(nextProductsOrUpdater => {
    setProducts(prev =>
      typeof nextProductsOrUpdater === 'function' ? nextProductsOrUpdater(prev) : nextProductsOrUpdater
    );
  }, []);

  const updateSettings = useCallback(nextSettingsOrUpdater => {
    setSettings(prev =>
      typeof nextSettingsOrUpdater === 'function'
        ? nextSettingsOrUpdater(prev)
        : { ...prev, ...nextSettingsOrUpdater }
    );
  }, []);

  const resetDefaults = useCallback(() => {
    setProducts(JSON.parse(JSON.stringify(DEFAULT_PRODUCTS)));
    setSettings({ ...DEFAULT_SETTINGS });
    showToast('Default catalogue restored');
  }, [showToast]);

  const value = useMemo(
    () => ({
      products,
      productsLoading,
      settings,
      leads,
      cart,
      cartEntries,
      cartCount,
      cartTotal,
      wishlist: wishlistItems,
      lang,
      activeSection,
      activeCat,
      onlyPriced,
      sortBy,
      searchQuery,
      scopedProducts,
      sectionCategories,
      filteredProducts,
      quickViewId,
      cartOpen,
      wishOpen,
      ownerOpen,
      ownerUnlocked,
      toastMessage,
      toastVisible,
      supabaseSession,
      setLang,
      toggleLang,
      t,
      getItem,
      getImgSrc,
      setActiveSection,
      setActiveCat,
      setOnlyPriced,
      setSortBy,
      setSearchQuery,
      resetFilters,
      openQuickView,
      openCart,
      openWish,
      openOwner,
      closeOwner,
      closeAllOverlays,
      setOwnerUnlocked,
      setSupabaseSession,
      addToCart,
      updateCartQty,
      removeCartItem,
      clearCart,
      toggleWishlist,
      logLead,
      clearLeads,
      enquireItem,
      updateProducts,
      updateSettings,
      resetDefaults,
      showToast
    }),
    [
      products,
      productsLoading,
      settings,
      leads,
      cart,
      cartEntries,
      cartCount,
      cartTotal,
      wishlistItems,
      lang,
      activeSection,
      activeCat,
      onlyPriced,
      sortBy,
      searchQuery,
      scopedProducts,
      sectionCategories,
      filteredProducts,
      quickViewId,
      cartOpen,
      wishOpen,
      ownerOpen,
      ownerUnlocked,
      toastMessage,
      toastVisible,
      supabaseSession,
      setLang,
      toggleLang,
      t,
      getItem,
      getImgSrc,
      setActiveSection,
      resetFilters,
      openQuickView,
      openCart,
      openWish,
      openOwner,
      closeOwner,
      closeAllOverlays,
      addToCart,
      updateCartQty,
      removeCartItem,
      clearCart,
      toggleWishlist,
      logLead,
      clearLeads,
      enquireItem,
      updateProducts,
      updateSettings,
      resetDefaults,
      showToast
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside a StoreProvider');
  }
  return ctx;
}
