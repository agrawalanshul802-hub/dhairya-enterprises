import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_CATEGORIES, DEFAULT_PRODUCTS, DEFAULT_SETTINGS, SECTION_LABELS } from './data/catalog.js';
import { IMG } from './data/images.js';
import {
  loadLeads,
  loadProducts,
  loadSettings,
  saveLeads,
  saveProducts,
  saveSettings
} from './services/storage.js';
import {
  deleteProductSupabase,
  fetchLeadsSupabase,
  fetchPublicCatalog,
  getSupabaseClient,
  getSupabaseSession,
  isSupabaseEnabled,
  saveSettingsSupabase,
  signInOwnerSupabase,
  signOutOwnerSupabase,
  updateLeadStatusSupabase,
  uploadProductImageSupabase,
  upsertProductSupabase
} from './services/supabase.js';
import {
  cleanPhoneDigits,
  exportCatalogueJSON,
  exportLeadsCSV,
  exportProductsCSV,
  parseCatalogueJSON
} from './utils/export.js';
import { compressImageToWebP } from './utils/imageCompress.js';
import {
  INACTIVITY_MS,
  clearLockState,
  getLockRemainingSeconds,
  hashPasscode,
  recordFailedAttempt,
  verifyPasscode
} from './utils/security.js';

const EMPTY_FORM = {
  id: '',
  name: '',
  category: '',
  section: 'furnishing',
  price: '0',
  fromPrice: '0',
  desc: '',
  moq: '',
  imgIdx: '0',
  customImg: '',
  extraImages: [],
  inStock: true
};

export default function OwnerApp() {
  const [products, setProducts] = useState(() => loadProducts());
  const [settings, setSettings] = useState(() => loadSettings());
  const [leads, setLeads] = useState(() => loadLeads());
  const [remoteLeads, setRemoteLeads] = useState([]);
  const [loadingLeads, setLoadingLeads] = useState(false);

  const [unlocked, setUnlocked] = useState(false);
  const [passInput, setPassInput] = useState('');
  const [loginMsg, setLoginMsg] = useState('');
  const [lockSeconds, setLockSeconds] = useState(() => getLockRemainingSeconds());
  const [checking, setChecking] = useState(false);

  const [activeTab, setActiveTab] = useState('products');
  const [formState, setFormState] = useState({ ...EMPTY_FORM, category: DEFAULT_CATEGORIES[0].name });
  const [customCatMode, setCustomCatMode] = useState(false);
  const [fileKey, setFileKey] = useState(0);

  const categoryOptions = [...new Set([
    ...DEFAULT_CATEGORIES.map(c => c.name),
    ...products.map(p => p.category).filter(Boolean)
  ])];

  const [stPhone, setStPhone] = useState(settings.phone || DEFAULT_SETTINGS.phone);
  const [stEmail, setStEmail] = useState(settings.email || DEFAULT_SETTINGS.email);
  const [stAddress, setStAddress] = useState(settings.address || DEFAULT_SETTINGS.address);
  const [stNewPass, setStNewPass] = useState('');

  const [supabaseSession, setSupabaseSession] = useState(null);
  const [checkingSession, setCheckingSession] = useState(isSupabaseEnabled());
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authMsg, setAuthMsg] = useState('');
  const [toast, setToast] = useState('');

  const supabaseEnabled = isSupabaseEnabled();

  const showToast = useCallback(message => {
    setToast(message);
    window.clearTimeout(window.__deAdmToast);
    window.__deAdmToast = window.setTimeout(() => setToast(''), 2400);
  }, []);

  const getImgSrc = item => item.customImg || IMG[item.imgIdx] || IMG[0];

  // Sync localStorage
  useEffect(() => saveProducts(products), [products]);
  useEffect(() => saveSettings(settings), [settings]);
  useEffect(() => saveLeads(leads), [leads]);

  // Keep settings form in sync
  useEffect(() => {
    setStPhone(settings.phone || DEFAULT_SETTINGS.phone);
    setStEmail(settings.email || DEFAULT_SETTINGS.email);
    setStAddress(settings.address || DEFAULT_SETTINGS.address);
  }, [settings]);

  // Supabase initial catalog & session
  useEffect(() => {
    if (!supabaseEnabled) return undefined;
    let active = true;

    fetchPublicCatalog(loadSettings()).then(remote => {
      if (!active || !remote) return;
      if (Array.isArray(remote.products)) setProducts(remote.products);
      if (remote.settings) setSettings(remote.settings);
    });

    getSupabaseSession()
      .then(session => {
        if (active) setSupabaseSession(session);
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });

    const client = getSupabaseClient();
    const { data: sub } = client
      ? client.auth.onAuthStateChange((event, session) => {
          if (!active) return;
          if (event === 'SIGNED_OUT') {
            setSupabaseSession(null);
          } else if (session) {
            setSupabaseSession(session);
          }
          setCheckingSession(false);
        })
      : { data: null };

    return () => {
      active = false;
      sub?.subscription?.unsubscribe?.();
    };
  }, [supabaseEnabled]);

  const loadCloudLeads = useCallback(async () => {
    if (!supabaseSession) return;
    setLoadingLeads(true);
    const res = await fetchLeadsSupabase();
    if (res.ok) setRemoteLeads(res.leads);
    setLoadingLeads(false);
  }, [supabaseSession]);

  useEffect(() => {
    if (unlocked && supabaseSession) loadCloudLeads();
  }, [unlocked, supabaseSession, loadCloudLeads]);

  // Lockout countdown
  useEffect(() => {
    if (unlocked || lockSeconds <= 0) return undefined;
    const t = window.setInterval(() => {
      const rem = getLockRemainingSeconds();
      setLockSeconds(rem);
      if (rem <= 0) setLoginMsg('');
    }, 1000);
    return () => window.clearInterval(t);
  }, [unlocked, lockSeconds]);

  // Auto-lock after 10 min idle
  useEffect(() => {
    if (!unlocked) return undefined;
    let timer = window.setTimeout(() => {
      setUnlocked(false);
      setLoginMsg('Session locked due to inactivity.');
    }, INACTIVITY_MS);

    const reset = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setUnlocked(false);
        setLoginMsg('Session locked due to inactivity.');
      }, INACTIVITY_MS);
    };

    window.addEventListener('pointerdown', reset);
    window.addEventListener('keydown', reset);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointerdown', reset);
      window.removeEventListener('keydown', reset);
    };
  }, [unlocked]);

  const handleUnlock = async e => {
    e.preventDefault();
    const rem = getLockRemainingSeconds();
    if (rem > 0) {
      setLockSeconds(rem);
      setLoginMsg(`Too many wrong attempts. Try again in ${rem}s.`);
      return;
    }

    setChecking(true);
    try {
      const ok = await verifyPasscode(passInput, settings.pinHash);
      if (ok) {
        clearLockState();
        setLockSeconds(0);
        setUnlocked(true);
        setPassInput('');
        setLoginMsg('');
      } else {
        const res = recordFailedAttempt();
        setPassInput('');
        if (res.lockedSeconds > 0) {
          setLockSeconds(res.lockedSeconds);
          setLoginMsg(`Too many wrong attempts. Locked for ${res.lockedSeconds}s.`);
        } else {
          setLoginMsg(`Wrong passcode. ${res.attemptsLeft} attempt${res.attemptsLeft === 1 ? '' : 's'} left.`);
        }
      }
    } finally {
      setChecking(false);
    }
  };

  const handleCloudSignIn = async e => {
    e.preventDefault();
    setAuthMsg('');
    const res = await signInOwnerSupabase(authEmail.trim(), authPassword);
    if (!res.ok) {
      setAuthMsg(res.error || 'Sign-in failed');
      return;
    }
    setSupabaseSession(res.session);
    setAuthPassword('');
    showToast('Supabase Cloud connected');
  };

  const handleCloudSignOut = async () => {
    await signOutOwnerSupabase();
    setSupabaseSession(null);
    setRemoteLeads([]);
    showToast('Signed out from cloud');
  };

  const resetForm = () => {
    setFormState({ ...EMPTY_FORM, category: DEFAULT_CATEGORIES[0].name });
    setCustomCatMode(false);
    setFileKey(k => k + 1);
  };

  const handleEdit = item => {
    setFormState({
      id: item.id,
      name: item.name,
      category: item.category,
      section: item.section,
      price: String(item.price || 0),
      fromPrice: String(item.fromPrice || 0),
      desc: item.desc || '',
      moq: item.moq || '',
      imgIdx: String(item.imgIdx || 0),
      customImg: item.customImg || '',
      extraImages: Array.isArray(item.extraImages) ? item.extraImages.slice(0, 3) : [],
      inStock: item.inStock !== false
    });
    setCustomCatMode(!categoryOptions.includes(item.category));
    setActiveTab('add');
  };

  const handleToggleStock = async item => {
    const updated = { ...item, inStock: !item.inStock };
    setProducts(prev => prev.map(p => (p.id === item.id ? updated : p)));
    if (supabaseSession) {
      const res = await upsertProductSupabase(updated);
      if (!res.ok) {
        showToast(`Cloud sync failed: ${res.error?.message || 'Try signing in again'}`);
        return;
      }
      showToast(updated.inStock ? 'Live: Marked In Stock' : 'Live: Marked Out of Stock');
      return;
    }
    showToast('Saved locally — connect Cloud Sync to update live site');
  };

  const handleDelete = async id => {
    setProducts(prev => prev.filter(p => p.id !== id));
    if (supabaseSession) {
      const res = await deleteProductSupabase(id);
      if (!res.ok) {
        showToast(`Cloud delete failed: ${res.error?.message || 'Try signing in again'}`);
        return;
      }
      showToast('Deleted live from storefront');
      return;
    }
    showToast('Deleted locally — connect Cloud Sync to update live site');
  };

  const handleFileChange = async e => {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;
    const file = await compressImageToWebP(rawFile);
    if (supabaseSession) {
      showToast('Compressing & uploading WebP photo...');
      const up = await uploadProductImageSupabase(file);
      if (up.ok && up.url) {
        setFormState(prev => ({ ...prev, customImg: up.url }));
        showToast('WebP photo uploaded');
        return;
      }
    }
    const reader = new FileReader();
    reader.onload = () => {
      setFormState(prev => ({ ...prev, customImg: String(reader.result || '') }));
      showToast('Photo compressed & ready');
    };
    reader.readAsDataURL(file);
  };

  const handleExtraFilesChange = async e => {
    const picked = [...(e.target.files || [])].slice(0, 3);
    if (!picked.length) return;
    showToast('Compressing extra photos...');
    const urls = [];
    for (const rawFile of picked) {
      const file = await compressImageToWebP(rawFile);
      if (supabaseSession) {
        const up = await uploadProductImageSupabase(file);
        if (up.ok && up.url) {
          urls.push(up.url);
          continue;
        }
      }
      const dataUrl = await new Promise(resolve => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result || ''));
        r.onerror = () => resolve('');
        r.readAsDataURL(file);
      });
      if (dataUrl) urls.push(dataUrl);
    }
    setFormState(prev => ({
      ...prev,
      extraImages: [...(prev.extraImages || []), ...urls].slice(0, 3)
    }));
    showToast(`${urls.length} extra photo${urls.length === 1 ? '' : 's'} added`);
  };

  const handlePrintLead = lead => {
    const win = window.open('', '_blank', 'width=760,height=900');
    if (!win) {
      showToast('Allow pop-ups to print bill/quote');
      return;
    }
    const safe = str =>
      String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    const phoneDigits = cleanPhoneDigits(settings.phone);
    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>Estimate — ${safe(settings.brandName)}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; color: #241d1c; margin: 0; padding: 36px; }
    .head { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #641c34; padding-bottom: 16px; margin-bottom: 24px; }
    .brand { display: flex; align-items: center; gap: 12px; }
    .brand img { width: 52px; height: 52px; object-fit: contain; }
    .brand h1 { margin: 0; font-size: 22px; color: #641c34; }
    .brand p { margin: 2px 0 0; font-size: 12.5px; color: #5e524e; }
    .meta { text-align: right; font-size: 12.5px; color: #5e524e; }
    .box { border: 1px solid #e6dfd4; border-radius: 8px; padding: 18px; background: #faf8f4; margin-bottom: 20px; }
    .box h2 { margin: 0 0 10px; font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em; color: #641c34; }
    pre { margin: 0; white-space: pre-wrap; font-family: inherit; font-size: 14px; line-height: 1.6; }
    .foot { margin-top: 40px; font-size: 12px; color: #7e716b; border-top: 1px solid #e6dfd4; padding-top: 12px; display: flex; justify-content: space-between; }
    @media print { body { padding: 16px; } }
  </style>
</head>
<body>
  <div class="head">
    <div class="brand">
      <img src="${window.location.origin}/logo-de.jpg" alt="">
      <div>
        <h1>${safe(settings.brandName)}</h1>
        <p>${safe(settings.address)}</p>
        <p>Phone / WhatsApp: +${safe(phoneDigits)} &middot; ${safe(settings.email)}</p>
      </div>
    </div>
    <div class="meta">
      <div><strong>${safe(lead.type || 'Order Estimate')}</strong></div>
      <div>${safe(lead.time)}</div>
      ${lead.status ? `<div>Status: <strong>${safe(lead.status)}</strong></div>` : ''}
    </div>
  </div>
  <div class="box">
    <h2>Order / Enquiry Details</h2>
    <pre>${safe(lead.text)}</pre>
  </div>
  ${lead.estimatedTotal > 0 ? `<p style="text-align:right;font-size:18px;font-weight:700;color:#641c34">Estimated Total: ₹${safe(lead.estimatedTotal)} + shipping</p>` : ''}
  <div class="foot">
    <span>Thank you for shopping with ${safe(settings.brandName)}!</span>
    <span>Delivery all over India</span>
  </div>
  <script>window.onload = () => window.print();</script>
</body>
</html>`;
    win.document.open();
    win.document.write(html);
    win.document.close();
  };

  const handleSaveProduct = async e => {
    e.preventDefault();
    const editId = formState.id;
    const data = {
      id: editId || `p-${Date.now()}`,
      name: formState.name.trim(),
      category: formState.category.trim(),
      section: formState.section,
      price: Number(formState.price) || 0,
      fromPrice: Number(formState.fromPrice) || 0,
      desc: formState.desc.trim(),
      moq: formState.moq.trim(),
      imgIdx: Number(formState.imgIdx) || 0,
      customImg: formState.customImg || '',
      extraImages: Array.isArray(formState.extraImages) ? formState.extraImages.slice(0, 3) : [],
      inStock: Boolean(formState.inStock)
    };

    if (editId) {
      setProducts(prev => prev.map(p => (p.id === editId ? { ...p, ...data } : p)));
    } else {
      setProducts(prev => [data, ...prev]);
    }

    if (supabaseSession) {
      const res = await upsertProductSupabase(data);
      if (!res.ok) {
        showToast(`Cloud publish failed: ${res.error?.message || 'Check Cloud Sync login'}`);
        return;
      }
      showToast(editId ? 'Updated live on storefront!' : 'Published live to storefront!');
    } else {
      showToast('Saved locally — sign in to Cloud Sync to publish live');
    }
    resetForm();
    setActiveTab('products');
  };

  const handleSaveSettings = async e => {
    e.preventDefault();
    const newPass = stNewPass.trim();
    if (newPass && newPass.length < 6) {
      showToast('New passcode must be at least 6 characters');
      return;
    }

    const nextSettings = {
      ...settings,
      phone: cleanPhoneDigits(stPhone) || DEFAULT_SETTINGS.phone,
      email: stEmail.trim() || DEFAULT_SETTINGS.email,
      address: stAddress.trim() || DEFAULT_SETTINGS.address,
      pinHash: newPass ? await hashPasscode(newPass) : settings.pinHash
    };
    delete nextSettings.pin;

    setSettings(nextSettings);
    setStNewPass('');
    if (supabaseSession) {
      const res = await saveSettingsSupabase(nextSettings);
      if (!res.ok) {
        showToast(`Cloud settings failed: ${res.error?.message || 'Try signing in again'}`);
        return;
      }
      showToast(newPass ? 'Settings & passcode updated live' : 'Settings published live');
    } else {
      showToast('Saved locally — connect Cloud Sync to update live site');
    }
  };

  const handleExportJSON = () => {
    const safe = { ...settings };
    delete safe.pin;
    delete safe.pinHash;
    exportCatalogueJSON({ settings: safe, products });
  };

  const handleImportJSON = e => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = parseCatalogueJSON(String(reader.result || ''));
        if (Array.isArray(parsed?.products)) setProducts(parsed.products);
        if (parsed?.settings && typeof parsed.settings === 'object') {
          setSettings(prev => ({ ...prev, ...parsed.settings }));
        }
        showToast('Backup imported');
      } catch {
        showToast('Invalid JSON file');
      } finally {
        input.value = '';
      }
    };
    reader.readAsText(file);
  };

  const activeLeads = supabaseSession ? remoteLeads : leads;
  const fixedCount = products.filter(p => p.price > 0).length;
  const outCount = products.filter(p => !p.inStock).length;

  // Dedicated Login Screen
  if (!unlocked) {
    return (
      <div className="adm-login-page">
        <div className="adm-login-card">
          <div className="adm-login-brand">
            <img src="/logo-de.jpg" alt="" />
            <div>
              <h1>Dhairya Enterprises</h1>
              <p>Private Owner Admin</p>
            </div>
          </div>

          <form onSubmit={handleUnlock}>
            <label htmlFor="admPass">
              Owner Passcode
              <input
                id="admPass"
                type="password"
                placeholder={lockSeconds > 0 ? `Locked (${lockSeconds}s)` : 'Enter passcode'}
                value={passInput}
                onChange={e => setPassInput(e.target.value)}
                disabled={lockSeconds > 0 || checking}
                autoComplete="current-password"
                required
                autoFocus
              />
            </label>
            <button
              type="submit"
              className="adm-btn adm-btn-primary"
              disabled={lockSeconds > 0 || checking}
            >
              {lockSeconds > 0 ? `Try again in ${lockSeconds}s` : 'Unlock Dashboard'}
            </button>
            <p className="adm-login-err" role="status">
              {lockSeconds > 0 ? `Too many attempts. Locked for ${lockSeconds}s.` : loginMsg}
            </p>
          </form>

          <p className="adm-login-note">
            SHA-256 protected &middot; 5-attempt lockout &middot; Auto-locks after 10 min idle
          </p>
        </div>
      </div>
    );
  }

  const pageTitleMap = {
    products: ['Products', 'Manage catalogue items, stock visibility, and pricing'],
    add: [formState.id ? 'Edit Product' : 'Add Product', 'Upload photos and publish directly to the storefront'],
    leads: ['Orders & Leads', supabaseSession ? 'Live orders & enquiries from all customers' : 'Local browser enquiries log'],
    settings: ['Settings & Exports', 'Store contact details, passcode, Excel CSV & JSON backup']
  };
  const [title, subtitle] = pageTitleMap[activeTab];

  return (
    <div className="adm-shell">
      <aside className="adm-sidebar">
        <div className="adm-brand">
          <img src="/logo-de.jpg" alt="" />
          <div>
            <strong>Dhairya Admin</strong>
            <span>Owner Workspace</span>
          </div>
        </div>

        <nav className="adm-nav" aria-label="Admin navigation">
          <button
            type="button"
            className={`adm-nav-btn${activeTab === 'products' ? ' active' : ''}`}
            onClick={() => setActiveTab('products')}
          >
            <span>Products</span>
            <span className="adm-nav-badge">{products.length}</span>
          </button>
          <button
            type="button"
            className={`adm-nav-btn${activeTab === 'add' ? ' active' : ''}`}
            onClick={() => {
              resetForm();
              setActiveTab('add');
            }}
          >
            <span>+ Add Product</span>
          </button>
          <button
            type="button"
            className={`adm-nav-btn${activeTab === 'leads' ? ' active' : ''}`}
            onClick={() => setActiveTab('leads')}
          >
            <span>Orders &amp; Leads</span>
            <span className="adm-nav-badge">{activeLeads.length}</span>
          </button>
          <button
            type="button"
            className={`adm-nav-btn${activeTab === 'settings' ? ' active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <span>Settings &amp; Excel</span>
          </button>
        </nav>

        <div className="adm-sidebar-foot">
          <a className="adm-store-link" href="/qr-poster.html" target="_blank" rel="noopener">
            Shop QR Poster &#8599;
          </a>
          <a className="adm-store-link" href="/" target="_blank" rel="noopener">
            View Storefront &#8599;
          </a>
          <button
            type="button"
            className="adm-lock-btn"
            onClick={() => {
              setUnlocked(false);
              setLoginMsg('Panel locked.');
            }}
          >
            Lock Panel
          </button>
        </div>
      </aside>

      <main className="adm-main">
        <div className="adm-topbar">
          <div>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
          <span className={`adm-cloud-pill${supabaseSession ? ' connected' : ''}`}>
            {supabaseSession
              ? `Cloud Connected: ${supabaseSession.user?.email || 'Owner'}`
              : checkingSession
                ? 'Checking Cloud...'
                : supabaseEnabled
                  ? 'Cloud Not Signed In'
                  : 'Local Mode'}
          </span>
        </div>

        {/* KPI Row */}
        <div className="adm-stats">
          <div className="adm-stat">
            <span>Total Products</span>
            <strong>{products.length}</strong>
          </div>
          <div className="adm-stat">
            <span>Fixed Price</span>
            <strong>{fixedCount}</strong>
          </div>
          <div className="adm-stat">
            <span>Out of Stock</span>
            <strong>{outCount}</strong>
          </div>
          <div className="adm-stat">
            <span>Orders &amp; Leads</span>
            <strong>{activeLeads.length}</strong>
          </div>
        </div>

        {/* Supabase Cloud Login Bar */}
        {supabaseEnabled && !checkingSession && (
          <div className="adm-auth-bar">
            {supabaseSession ? (
              <>
                <span style={{ fontSize: '13px', fontWeight: 600 }}>
                  Live Supabase sync active — changes publish to every customer immediately.
                </span>
                <button type="button" className="adm-btn adm-btn-outline adm-btn-sm" onClick={handleCloudSignOut}>
                  Sign Out
                </button>
              </>
            ) : (
              <form onSubmit={handleCloudSignIn} style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', width: '100%' }}>
                <strong style={{ fontSize: '12.5px' }}>Cloud Sync Sign In:</strong>
                <input
                  type="email"
                  placeholder="Owner email"
                  value={authEmail}
                  onChange={e => setAuthEmail(e.target.value)}
                  required
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={authPassword}
                  onChange={e => setAuthPassword(e.target.value)}
                  required
                />
                <button type="submit" className="adm-btn adm-btn-primary adm-btn-sm">
                  Connect Cloud
                </button>
                {authMsg && <span style={{ fontSize: '12px', color: 'var(--adm-red)' }}>{authMsg}</span>}
              </form>
            )}
          </div>
        )}

        {/* Products Tab */}
        {activeTab === 'products' && (
          <section className="adm-card">
            <div className="adm-card-head">
              <h2>Catalogue Items</h2>
              <button
                type="button"
                className="adm-btn adm-btn-primary adm-btn-sm"
                onClick={() => {
                  resetForm();
                  setActiveTab('add');
                }}
              >
                + Add Product
              </button>
            </div>
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Section</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="adm-empty">
                        No products yet. Click <strong>+ Add Product</strong> to publish your first item.
                      </td>
                    </tr>
                  ) : (
                    products.map(item => {
                      const meta = SECTION_LABELS[item.section] || SECTION_LABELS.furnishing;
                      const priceText = item.price
                        ? `₹${item.price}`
                        : item.fromPrice
                          ? `From ₹${item.fromPrice}`
                          : 'Enquiry';
                      return (
                        <tr key={item.id}>
                          <td>
                            <div className="adm-prod-cell">
                              <img src={getImgSrc(item)} alt="" />
                              <div>
                                <strong>{item.name}</strong>
                                <div style={{ fontSize: '12px', color: 'var(--adm-muted)' }}>{item.category}</div>
                              </div>
                            </div>
                          </td>
                          <td><span className="adm-pill">{meta.label}</span></td>
                          <td><strong>{priceText}</strong></td>
                          <td>
                            <span className={`adm-pill ${item.inStock ? 'adm-pill-ok' : 'adm-pill-out'}`}>
                              {item.inStock ? 'In Stock' : 'Hidden'}
                            </span>
                          </td>
                          <td>
                            <div className="adm-row-actions">
                              <button type="button" className="adm-btn adm-btn-outline adm-btn-sm" onClick={() => handleEdit(item)}>
                                Edit
                              </button>
                              <button type="button" className="adm-btn adm-btn-outline adm-btn-sm" onClick={() => handleToggleStock(item)}>
                                {item.inStock ? 'Hide' : 'Show'}
                              </button>
                              <button type="button" className="adm-btn adm-btn-danger adm-btn-sm" onClick={() => handleDelete(item.id)}>
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Add / Edit Product Tab */}
        {activeTab === 'add' && (
          <section className="adm-card">
            <div className="adm-card-head">
              <h2>{formState.id ? 'Edit Product' : 'New Product'}</h2>
            </div>
            <form className="adm-form" onSubmit={handleSaveProduct}>
              <div className="adm-form-grid">
                <label>
                  Product Name *
                  <input
                    type="text"
                    required
                    placeholder="e.g. Cotton Printed Bedsheet"
                    value={formState.name}
                    onChange={e => setFormState(p => ({ ...p, name: e.target.value }))}
                  />
                </label>
                <label>
                  Category *
                  <select
                    required={!customCatMode}
                    value={customCatMode ? '__custom__' : formState.category}
                    onChange={e => {
                      const val = e.target.value;
                      if (val === '__custom__') {
                        setCustomCatMode(true);
                        setFormState(p => ({ ...p, category: '' }));
                      } else {
                        setCustomCatMode(false);
                        const meta = DEFAULT_CATEGORIES.find(c => c.name === val);
                        setFormState(p => ({
                          ...p,
                          category: val,
                          section: meta ? meta.section : p.section
                        }));
                      }
                    }}
                  >
                    {categoryOptions.map(cat => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                    <option value="__custom__">+ Custom category...</option>
                  </select>
                  {customCatMode && (
                    <input
                      type="text"
                      required
                      placeholder="Type new category name"
                      value={formState.category}
                      onChange={e => setFormState(p => ({ ...p, category: e.target.value }))}
                      style={{ marginTop: '6px' }}
                    />
                  )}
                </label>
              </div>

              <div className="adm-form-grid">
                <label>
                  Section
                  <select
                    value={formState.section}
                    onChange={e => setFormState(p => ({ ...p, section: e.target.value }))}
                  >
                    <option value="furnishing">Home &amp; Decor</option>
                    <option value="events">Mandap &amp; Uniforms</option>
                    <option value="tech">Mobile &amp; Tech</option>
                  </select>
                </label>
                <label>
                  Price (₹, 0 = Enquiry)
                  <input
                    type="number"
                    min="0"
                    value={formState.price}
                    onChange={e => setFormState(p => ({ ...p, price: e.target.value }))}
                  />
                </label>
                <label>
                  Starting From (₹, optional)
                  <input
                    type="number"
                    min="0"
                    value={formState.fromPrice}
                    onChange={e => setFormState(p => ({ ...p, fromPrice: e.target.value }))}
                  />
                </label>
              </div>

              <label>
                Description
                <textarea
                  rows={2}
                  value={formState.desc}
                  onChange={e => setFormState(p => ({ ...p, desc: e.target.value }))}
                />
              </label>

              <label>
                Wholesale / MOQ Note
                <input
                  type="text"
                  placeholder="e.g. Bulk rate available on 10+ pcs"
                  value={formState.moq}
                  onChange={e => setFormState(p => ({ ...p, moq: e.target.value }))}
                />
              </label>

              <div className="adm-form-grid">
                <label>
                  Main Product Photo {supabaseSession ? '(Cloud WebP)' : '(Local)'}
                  <input key={fileKey} type="file" accept="image/*" onChange={handleFileChange} />
                </label>
                {formState.customImg && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <img
                      src={formState.customImg}
                      alt="Product preview"
                      style={{
                        width: '72px',
                        height: '72px',
                        objectFit: 'cover',
                        borderRadius: '8px',
                        border: '1px solid var(--adm-border)',
                        background: '#fff'
                      }}
                    />
                    <button
                      type="button"
                      className="adm-btn adm-btn-danger adm-btn-sm"
                      onClick={() => {
                        setFormState(p => ({ ...p, customImg: '' }));
                        setFileKey(k => k + 1);
                      }}
                    >
                      Remove Photo
                    </button>
                  </div>
                )}
              </div>

              <div className="adm-form-grid">
                <label>
                  Extra Gallery Photos (up to 3, optional)
                  <input
                    key={`extra-${fileKey}`}
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={(formState.extraImages || []).length >= 3}
                    onChange={handleExtraFilesChange}
                  />
                </label>
                {(formState.extraImages || []).length > 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    {formState.extraImages.map((src, idx) => (
                      <div key={`${src.slice(0, 20)}-${idx}`} style={{ position: 'relative' }}>
                        <img
                          src={src}
                          alt={`Extra ${idx + 1}`}
                          style={{
                            width: '60px',
                            height: '60px',
                            objectFit: 'cover',
                            borderRadius: '8px',
                            border: '1px solid var(--adm-border)',
                            background: '#fff'
                          }}
                        />
                        <button
                          type="button"
                          aria-label="Remove extra photo"
                          onClick={() =>
                            setFormState(p => ({
                              ...p,
                              extraImages: p.extraImages.filter((_, i) => i !== idx)
                            }))
                          }
                          style={{
                            position: 'absolute',
                            top: '-6px',
                            right: '-6px',
                            width: '20px',
                            height: '20px',
                            borderRadius: '50%',
                            border: 0,
                            background: '#b42341',
                            color: '#fff',
                            fontSize: '12px',
                            lineHeight: 1,
                            cursor: 'pointer'
                          }}
                        >
                          &times;
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <label className="adm-check">
                <input
                  type="checkbox"
                  checked={formState.inStock}
                  onChange={e => setFormState(p => ({ ...p, inStock: e.target.checked }))}
                />
                <span>In Stock</span>
              </label>

              <div className="adm-actions">
                <button type="submit" className="adm-btn adm-btn-primary">
                  {formState.id ? 'Update Product' : 'Save Product'}
                </button>
                <button type="button" className="adm-btn adm-btn-outline" onClick={resetForm}>
                  Clear
                </button>
              </div>
            </form>
          </section>
        )}

        {/* Orders & Leads Tab */}
        {activeTab === 'leads' && (
          <section className="adm-card">
            <div className="adm-card-head">
              <h2>Customer Orders &amp; Enquiries</h2>
              <div className="adm-actions">
                <button
                  type="button"
                  className="adm-btn adm-btn-outline adm-btn-sm"
                  onClick={() => {
                    exportLeadsCSV(activeLeads);
                    showToast('Orders exported for Excel');
                  }}
                >
                  Export Excel CSV
                </button>
                {supabaseSession ? (
                  <button
                    type="button"
                    className="adm-btn adm-btn-primary adm-btn-sm"
                    onClick={loadCloudLeads}
                    disabled={loadingLeads}
                  >
                    {loadingLeads ? 'Refreshing...' : 'Refresh'}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="adm-btn adm-btn-danger adm-btn-sm"
                    onClick={() => {
                      setLeads([]);
                      showToast('Local log cleared');
                    }}
                  >
                    Clear Log
                  </button>
                )}
              </div>
            </div>

            {activeLeads.length === 0 ? (
              <div className="adm-empty">
                {supabaseSession ? 'No cloud orders yet.' : 'No orders logged in this browser yet.'}
              </div>
            ) : (
              <div className="adm-leads">
                {activeLeads.map(lead => (
                  <div className="adm-lead-card" key={lead.id}>
                    <div className="adm-lead-head">
                      <strong>{lead.type}</strong>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
                        <span>{lead.time}</span>
                        <button
                          type="button"
                          className="adm-btn adm-btn-outline adm-btn-sm"
                          onClick={() => handlePrintLead(lead)}
                        >
                          Print Bill / Quote
                        </button>
                        {lead.remote && (
                          <select
                            aria-label="Order status"
                            value={lead.status || 'New'}
                            onChange={async e => {
                              const next = e.target.value;
                              const res = await updateLeadStatusSupabase(lead.id, next);
                              if (res.ok) {
                                setRemoteLeads(prev =>
                                  prev.map(l => (l.id === lead.id ? { ...l, status: next } : l))
                                );
                                showToast(`Marked as ${next}`);
                              }
                            }}
                          >
                            <option value="New">New</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Dispatched">Dispatched</option>
                            <option value="Closed">Closed</option>
                          </select>
                        )}
                      </span>
                    </div>
                    <pre>{lead.text}</pre>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Settings & Excel Tab */}
        {activeTab === 'settings' && (
          <section className="adm-card">
            <div className="adm-card-head">
              <h2>Store Settings &amp; Backups</h2>
            </div>
            <form className="adm-form" onSubmit={handleSaveSettings}>
              <div className="adm-form-grid">
                <label>
                  Primary WhatsApp Number (with 91)
                  <input type="text" required value={stPhone} onChange={e => setStPhone(e.target.value)} />
                </label>
                <label>
                  Store Email
                  <input type="email" required value={stEmail} onChange={e => setStEmail(e.target.value)} />
                </label>
              </div>
              <label>
                Store Address
                <input type="text" required value={stAddress} onChange={e => setStAddress(e.target.value)} />
              </label>
              <label>
                New Owner Passcode (min 6 chars, leave blank to keep current)
                <input
                  type="password"
                  minLength={6}
                  maxLength={32}
                  autoComplete="new-password"
                  placeholder="Enter new passcode"
                  value={stNewPass}
                  onChange={e => setStNewPass(e.target.value)}
                />
              </label>
              <div className="adm-actions">
                <button type="submit" className="adm-btn adm-btn-primary">
                  Save Settings
                </button>
                <button
                  type="button"
                  className="adm-btn adm-btn-outline"
                  onClick={() => {
                    exportProductsCSV(products);
                    showToast('Products exported for Excel');
                  }}
                >
                  Export Products (Excel CSV)
                </button>
                <button
                  type="button"
                  className="adm-btn adm-btn-outline"
                  onClick={() => {
                    exportLeadsCSV(activeLeads);
                    showToast('Orders exported for Excel');
                  }}
                >
                  Export Orders (Excel CSV)
                </button>
                <button type="button" className="adm-btn adm-btn-outline" onClick={handleExportJSON}>
                  Export JSON
                </button>
                <label className="adm-btn adm-btn-outline" style={{ cursor: 'pointer', flexDirection: 'row' }}>
                  Import JSON
                  <input type="file" accept="application/json" hidden onChange={handleImportJSON} />
                </label>
                <button
                  type="button"
                  className="adm-btn adm-btn-danger"
                  onClick={() => {
                    setProducts(JSON.parse(JSON.stringify(DEFAULT_PRODUCTS)));
                    setSettings({ ...DEFAULT_SETTINGS });
                    showToast('Reset to defaults');
                  }}
                >
                  Reset Defaults
                </button>
              </div>
            </form>
          </section>
        )}
      </main>

      {toast && <div className="adm-toast" role="status">{toast}</div>}
    </div>
  );
}
