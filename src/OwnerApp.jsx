import { useCallback, useEffect, useState } from 'react';
import ThemeToggle from './components/ThemeToggle.jsx';
import { DEFAULT_CATEGORIES, DEFAULT_SETTINGS, SECTION_LABELS } from './data/catalog.js';
import { IMG } from './data/images.js';
import {
  loadProducts,
  loadSettings,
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

const EMPTY_FORM = {
  id: '',
  name: '',
  category: DEFAULT_CATEGORIES[0].name,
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
  const [loadingCatalog, setLoadingCatalog] = useState(
    () => isSupabaseEnabled() && loadProducts().length === 0
  );
  const [settings, setSettings] = useState(() => loadSettings());
  const [remoteLeads, setRemoteLeads] = useState([]);
  const [loadingLeads, setLoadingLeads] = useState(false);

  const [session, setSession] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [loginError, setLoginError] = useState('');

  const [activeTab, setActiveTab] = useState('products');
  const [formState, setFormState] = useState(EMPTY_FORM);
  const [customCatMode, setCustomCatMode] = useState(false);
  const [fileKey, setFileKey] = useState(0);

  const [stPhone, setStPhone] = useState(settings.phone || DEFAULT_SETTINGS.phone);
  const [stEmail, setStEmail] = useState(settings.email || DEFAULT_SETTINGS.email);
  const [stAddress, setStAddress] = useState(settings.address || DEFAULT_SETTINGS.address);
  const [toast, setToast] = useState('');

  const categoryOptions = [...new Set([
    ...DEFAULT_CATEGORIES.map(c => c.name),
    ...products.map(p => p.category).filter(Boolean)
  ])];

  const showToast = useCallback(message => {
    setToast(message);
    window.clearTimeout(window.__deAdmToast);
    window.__deAdmToast = window.setTimeout(() => setToast(''), 2500);
  }, []);

  const getImgSrc = item => item.customImg || IMG[item.imgIdx] || IMG[0];

  useEffect(() => saveProducts(products), [products]);
  useEffect(() => saveSettings(settings), [settings]);

  useEffect(() => {
    setStPhone(settings.phone || DEFAULT_SETTINGS.phone);
    setStEmail(settings.email || DEFAULT_SETTINGS.email);
    setStAddress(settings.address || DEFAULT_SETTINGS.address);
  }, [settings]);

  // Restore Supabase session & load live catalog once
  useEffect(() => {
    let active = true;

    getSupabaseSession()
      .then(s => {
        if (active) setSession(s);
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });

    fetchPublicCatalog(loadSettings())
      .then(remote => {
        if (!active || !remote) return;
        if (Array.isArray(remote.products)) setProducts(remote.products);
        if (remote.settings) setSettings(remote.settings);
      })
      .finally(() => {
        if (active) setLoadingCatalog(false);
      });

    const client = getSupabaseClient();
    const { data: sub } = client
      ? client.auth.onAuthStateChange((event, nextSession) => {
          if (!active) return;
          if (event === 'SIGNED_OUT') {
            setSession(null);
            setRemoteLeads([]);
          } else if (nextSession) {
            setSession(nextSession);
          }
          setCheckingSession(false);
        })
      : { data: null };

    return () => {
      active = false;
      sub?.subscription?.unsubscribe?.();
    };
  }, []);

  const loadCloudLeads = useCallback(async () => {
    if (!session) return;
    setLoadingLeads(true);
    const res = await fetchLeadsSupabase();
    if (res.ok) setRemoteLeads(res.leads);
    setLoadingLeads(false);
  }, [session]);

  useEffect(() => {
    if (session) loadCloudLeads();
  }, [session, loadCloudLeads]);

  const handleSignIn = async e => {
    e.preventDefault();
    setLoginError('');
    setSigningIn(true);
    try {
      const res = await signInOwnerSupabase(authEmail.trim(), authPassword);
      if (!res.ok) {
        setLoginError(res.error || 'Wrong email or password.');
        return;
      }
      setSession(res.session);
      setAuthPassword('');
      showToast('Signed in — Live Cloud connected');
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOutOwnerSupabase();
    setSession(null);
    setRemoteLeads([]);
    showToast('Signed out');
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
    const res = await upsertProductSupabase(updated);
    if (!res.ok) {
      showToast(`Sync failed: ${res.error?.message || 'Please try again'}`);
      return;
    }
    setProducts(prev => prev.map(p => (p.id === item.id ? updated : p)));
    showToast(updated.inStock ? 'Live: In Stock' : 'Live: Hidden');
  };

  const handleDelete = async id => {
    const res = await deleteProductSupabase(id);
    if (!res.ok) {
      showToast(`Delete failed: ${res.error?.message || 'Please try again'}`);
      return;
    }
    setProducts(prev => prev.filter(p => p.id !== id));
    showToast('Deleted live from storefront');
  };

  const handleFileChange = async e => {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;
    showToast('Compressing & uploading photo...');
    const file = await compressImageToWebP(rawFile);
    const up = await uploadProductImageSupabase(file);
    if (up.ok && up.url) {
      setFormState(prev => ({ ...prev, customImg: up.url }));
      showToast('Photo uploaded');
      return;
    }
    showToast('Photo upload failed — please try again');
  };

  const handleExtraFilesChange = async e => {
    const picked = [...(e.target.files || [])].slice(0, 3);
    if (!picked.length) return;
    showToast('Compressing & uploading extra photos...');
    const urls = [];
    for (const rawFile of picked) {
      const file = await compressImageToWebP(rawFile);
      const up = await uploadProductImageSupabase(file);
      if (up.ok && up.url) urls.push(up.url);
    }
    if (!urls.length) {
      showToast('Upload failed — please try again');
      return;
    }
    setFormState(prev => ({
      ...prev,
      extraImages: [...(prev.extraImages || []), ...urls].slice(0, 3)
    }));
    showToast(`${urls.length} extra photo${urls.length === 1 ? '' : 's'} uploaded`);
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

    const res = await upsertProductSupabase(data);
    if (!res.ok) {
      showToast(`Publish failed: ${res.error?.message || 'Check your connection'}`);
      return;
    }

    if (editId) {
      setProducts(prev => prev.map(p => (p.id === editId ? { ...p, ...data } : p)));
      showToast('Updated live on storefront!');
    } else {
      setProducts(prev => [data, ...prev]);
      showToast('Published live to storefront!');
    }

    resetForm();
    setActiveTab('products');
  };

  const handleSaveSettings = async e => {
    e.preventDefault();
    const nextSettings = {
      ...settings,
      phone: cleanPhoneDigits(stPhone) || DEFAULT_SETTINGS.phone,
      email: stEmail.trim() || DEFAULT_SETTINGS.email,
      address: stAddress.trim() || DEFAULT_SETTINGS.address
    };
    const res = await saveSettingsSupabase(nextSettings);
    if (!res.ok) {
      showToast(`Settings update failed: ${res.error?.message || 'Please try again'}`);
      return;
    }
    setSettings(nextSettings);
    showToast('Store settings published live');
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
    reader.onload = async () => {
      try {
        const parsed = parseCatalogueJSON(String(reader.result || ''));
        if (Array.isArray(parsed?.products)) {
          for (const item of parsed.products) {
            await upsertProductSupabase(item);
          }
          setProducts(parsed.products);
        }
        if (parsed?.settings && typeof parsed.settings === 'object') {
          const merged = { ...settings, ...parsed.settings };
          await saveSettingsSupabase(merged);
          setSettings(merged);
        }
        showToast('Backup imported live');
      } catch {
        showToast('Invalid JSON file');
      } finally {
        input.value = '';
      }
    };
    reader.readAsText(file);
  };

  if (checkingSession) {
    return (
      <div className="adm-login-page">
        <div className="adm-login-card">
          <div className="adm-login-head">
            <div className="adm-login-brand">
              <img src="/logo-de.jpg" alt="" aria-hidden="true" />
              <div>
                <h1>Dhairya Enterprises</h1>
                <p>Owner Login</p>
              </div>
            </div>
            <ThemeToggle />
          </div>
          <div className="adm-skeleton-card" aria-busy="true" aria-label="Checking session">
            <span className="skeleton-block adm-skeleton-field" />
            <span className="skeleton-block adm-skeleton-field" />
            <span className="skeleton-block adm-skeleton-btn" />
          </div>
        </div>
      </div>
    );
  }

  // Single Simple Login Screen (Supabase Email + Password)
  if (!session) {
    return (
      <div className="adm-login-page">
        <div className="adm-login-card">
          <div className="adm-login-head">
            <div className="adm-login-brand">
              <img src="/logo-de.jpg" alt="" aria-hidden="true" />
              <div>
                <h1>Dhairya Enterprises</h1>
                <p>Owner Login</p>
              </div>
            </div>
            <ThemeToggle />
          </div>

          <form onSubmit={handleSignIn}>
            <label htmlFor="admEmail">
              Email
              <input
                id="admEmail"
                type="email"
                placeholder="dhairyauniform@gmail.com"
                aria-label="Owner email"
                value={authEmail}
                onChange={e => setAuthEmail(e.target.value)}
                autoComplete="email"
                required
                autoFocus
              />
            </label>
            <label htmlFor="admPass">
              Password
              <input
                id="admPass"
                type="password"
                placeholder="Enter password"
                aria-label="Owner password"
                value={authPassword}
                onChange={e => setAuthPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </label>
            <button
              type="submit"
              className="adm-btn adm-btn-primary"
              disabled={signingIn}
              aria-label={signingIn ? 'Signing in' : 'Sign In'}
            >
              {signingIn ? 'Signing in...' : 'Sign In'}
            </button>
            <p className="adm-login-err" role="status" aria-live="polite">
              {loginError}
            </p>
          </form>

          <p className="adm-login-note">
            One-time login &middot; Stays signed in automatically
          </p>
        </div>
      </div>
    );
  }

  const fixedCount = products.filter(p => p.price > 0).length;
  const outCount = products.filter(p => !p.inStock).length;
  const pageTitleMap = {
    products: ['Products', 'Manage catalogue items, stock visibility, and pricing'],
    add: [formState.id ? 'Edit Product' : 'Add Product', 'Upload photos and publish live to the storefront'],
    leads: ['Orders & Leads', 'Live orders & enquiries from all customers'],
    settings: ['Settings & Excel', 'Store contact details, Excel CSV & JSON backup']
  };
  const [title, subtitle] = pageTitleMap[activeTab];

  return (
    <div className="adm-shell">
      <aside className="adm-sidebar">
        <div className="adm-brand">
          <img src="/logo-de.jpg" alt="" aria-hidden="true" />
          <div>
            <strong>Dhairya Admin</strong>
            <span>Owner Workspace</span>
          </div>
        </div>

        <nav className="adm-nav" aria-label="Admin navigation">
          <button
            type="button"
            className={`adm-nav-btn${activeTab === 'products' ? ' active' : ''}`}
            aria-current={activeTab === 'products' ? 'page' : undefined}
            onClick={() => setActiveTab('products')}
          >
            <span>Products</span>
            <span className="adm-nav-badge">{products.length}</span>
          </button>
          <button
            type="button"
            className={`adm-nav-btn${activeTab === 'add' ? ' active' : ''}`}
            aria-current={activeTab === 'add' ? 'page' : undefined}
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
            aria-current={activeTab === 'leads' ? 'page' : undefined}
            onClick={() => setActiveTab('leads')}
          >
            <span>Orders &amp; Leads</span>
            <span className="adm-nav-badge">{remoteLeads.length}</span>
          </button>
          <button
            type="button"
            className={`adm-nav-btn${activeTab === 'settings' ? ' active' : ''}`}
            aria-current={activeTab === 'settings' ? 'page' : undefined}
            onClick={() => setActiveTab('settings')}
          >
            <span>Settings &amp; Excel</span>
          </button>
        </nav>

        <div className="adm-sidebar-foot">
          <a
            className="adm-store-link"
            href="/qr-poster.html"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open Shop QR Poster in new tab"
          >
            Shop QR Poster &#8599;
          </a>
          <a
            className="adm-store-link"
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View Storefront in new tab"
          >
            View Storefront &#8599;
          </a>
          <button
            type="button"
            className="adm-lock-btn"
            onClick={handleSignOut}
            aria-label="Sign out of Owner Admin"
          >
            Sign Out
          </button>
        </div>
      </aside>

      <main className="adm-main">
        <div className="adm-topbar">
          <div>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
          <div className="adm-topbar-actions">
            <span className="adm-cloud-pill connected">
              Live: {session.user?.email || 'Owner'}
            </span>
            <ThemeToggle />
          </div>
        </div>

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
            <strong>{remoteLeads.length}</strong>
          </div>
        </div>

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
                <tbody aria-busy={loadingCatalog && products.length === 0}>
                  {loadingCatalog && products.length === 0 ? (
                    [0, 1, 2, 3].map(idx => (
                      <tr className="adm-skeleton-row" key={idx} aria-label="Loading products">
                        <td><span className="skeleton-block adm-skeleton-cell" /></td>
                        <td><span className="skeleton-block adm-skeleton-cell-sm" /></td>
                        <td><span className="skeleton-block adm-skeleton-cell-sm" /></td>
                        <td><span className="skeleton-block adm-skeleton-cell-sm" /></td>
                        <td><span className="skeleton-block adm-skeleton-cell" /></td>
                      </tr>
                    ))
                  ) : products.length === 0 ? (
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
                                <div className="adm-prod-cat">{item.category}</div>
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
                              <button
                                type="button"
                                className="adm-btn adm-btn-outline adm-btn-sm"
                                aria-label={`Edit ${item.name}`}
                                onClick={() => handleEdit(item)}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="adm-btn adm-btn-outline adm-btn-sm"
                                aria-label={`${item.inStock ? 'Hide' : 'Show'} ${item.name}`}
                                onClick={() => handleToggleStock(item)}
                              >
                                {item.inStock ? 'Hide' : 'Show'}
                              </button>
                              <button
                                type="button"
                                className="adm-btn adm-btn-danger adm-btn-sm"
                                aria-label={`Delete ${item.name}`}
                                onClick={() => handleDelete(item.id)}
                              >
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
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                    <option value="__custom__">+ Custom category...</option>
                  </select>
                  {customCatMode && (
                    <input
                      type="text"
                      className="adm-custom-cat-input"
                      required
                      placeholder="Type new category name"
                      aria-label="Custom category name"
                      value={formState.category}
                      onChange={e => setFormState(p => ({ ...p, category: e.target.value }))}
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
                  Main Product Photo (Auto WebP)
                  <input key={fileKey} type="file" accept="image/*" onChange={handleFileChange} />
                </label>
                {formState.customImg && (
                  <div className="adm-preview-row">
                    <img
                      src={formState.customImg}
                      alt="Product preview"
                      className="adm-preview-thumb"
                    />
                    <button
                      type="button"
                      className="adm-btn adm-btn-danger adm-btn-sm"
                      aria-label="Remove main product photo"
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
                  <div className="adm-extra-list">
                    {formState.extraImages.map((src, idx) => (
                      <div key={`${src.slice(0, 20)}-${idx}`} className="adm-extra-item">
                        <img
                          src={src}
                          alt={`Extra ${idx + 1}`}
                          className="adm-extra-thumb"
                        />
                        <button
                          type="button"
                          className="adm-extra-remove"
                          aria-label={`Remove extra photo ${idx + 1}`}
                          onClick={() =>
                            setFormState(p => ({
                              ...p,
                              extraImages: p.extraImages.filter((_, i) => i !== idx)
                            }))
                          }
                        >
                          <span aria-hidden="true">&times;</span>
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
                  {formState.id ? 'Update Product' : 'Publish Live'}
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
                    exportLeadsCSV(remoteLeads);
                    showToast('Orders exported for Excel');
                  }}
                >
                  Export Excel CSV
                </button>
                <button
                  type="button"
                  className="adm-btn adm-btn-primary adm-btn-sm"
                  onClick={loadCloudLeads}
                  disabled={loadingLeads}
                >
                  {loadingLeads ? 'Refreshing...' : 'Refresh'}
                </button>
              </div>
            </div>

            {loadingLeads ? (
              <div className="adm-leads" aria-busy="true" aria-label="Loading orders and leads">
                {[0, 1, 2].map(idx => (
                  <div className="adm-skeleton-lead" key={idx}>
                    <span className="skeleton-block adm-skeleton-lead-head" />
                    <span className="skeleton-block adm-skeleton-lead-line" />
                    <span className="skeleton-block adm-skeleton-lead-line short" />
                  </div>
                ))}
              </div>
            ) : remoteLeads.length === 0 ? (
              <div className="adm-empty">No orders or enquiries yet.</div>
            ) : (
              <div className="adm-leads">
                {remoteLeads.map(lead => (
                  <div className="adm-lead-card" key={lead.id}>
                    <div className="adm-lead-head">
                      <strong>#{lead.id} &middot; {lead.type}</strong>
                      <span className="adm-lead-controls">
                        <span>{lead.time}</span>
                        <button
                          type="button"
                          className="adm-btn adm-btn-outline adm-btn-sm"
                          aria-label={`Print bill or quote for order ${lead.id}`}
                          onClick={() => handlePrintLead(lead)}
                        >
                          Print Bill / Quote
                        </button>
                        <select
                          aria-label={`Order status for order ${lead.id}`}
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
              <h2>Store Settings &amp; Excel Exports</h2>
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
                    exportLeadsCSV(remoteLeads);
                    showToast('Orders exported for Excel');
                  }}
                >
                  Export Orders (Excel CSV)
                </button>
                <button type="button" className="adm-btn adm-btn-outline" onClick={handleExportJSON}>
                  Export JSON
                </button>
                <label className="adm-btn adm-btn-outline adm-import-label">
                  Import JSON
                  <input type="file" accept="application/json" hidden onChange={handleImportJSON} />
                </label>
              </div>
            </form>
          </section>
        )}
      </main>

      {toast && (
        <div className="adm-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
