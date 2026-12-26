import { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext.jsx';
import { DEFAULT_SETTINGS, SECTION_LABELS } from '../data/catalog.js';
import { IMG } from '../data/images.js';
import {
  deleteProductSupabase,
  fetchLeadsSupabase,
  isSupabaseEnabled,
  saveSettingsSupabase,
  signInOwnerSupabase,
  signOutOwnerSupabase,
  updateLeadStatusSupabase,
  uploadProductImageSupabase,
  upsertProductSupabase
} from '../services/supabase.js';
import {
  cleanPhoneDigits,
  exportCatalogueJSON,
  exportLeadsCSV,
  exportProductsCSV,
  parseCatalogueJSON
} from '../utils/export.js';
import {
  INACTIVITY_MS,
  clearLockState,
  getLockRemainingSeconds,
  hashPasscode,
  recordFailedAttempt,
  verifyPasscode
} from '../utils/security.js';
import CountUp from './reactbits/CountUp.jsx';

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
  inStock: true
};

export default function OwnerPanelModal() {
  const {
    ownerOpen,
    ownerUnlocked,
    setOwnerUnlocked,
    closeOwner,
    products,
    settings,
    leads,
    getItem,
    getImgSrc,
    updateProducts,
    updateSettings,
    clearLeads,
    resetDefaults,
    showToast,
    supabaseSession,
    setSupabaseSession
  } = useStore();

  const [pinInput, setPinInput] = useState('');
  const [pinMsg, setPinMsg] = useState('');
  const [activeTab, setActiveTab] = useState('products');

  const [formState, setFormState] = useState(EMPTY_FORM);
  const [fileInputKey, setFileInputKey] = useState(0);

  const [stPhone, setStPhone] = useState(settings.phone || DEFAULT_SETTINGS.phone);
  const [stEmail, setStEmail] = useState(settings.email || DEFAULT_SETTINGS.email);
  const [stAddress, setStAddress] = useState(settings.address || DEFAULT_SETTINGS.address);
  const [stPin, setStPin] = useState('');
  const [lockSeconds, setLockSeconds] = useState(0);
  const [checkingPin, setCheckingPin] = useState(false);

  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authStatus, setAuthStatus] = useState('');
  const [remoteLeads, setRemoteLeads] = useState([]);
  const [loadingLeads, setLoadingLeads] = useState(false);

  const loadCloudLeads = async () => {
    if (!supabaseSession) return;
    setLoadingLeads(true);
    const res = await fetchLeadsSupabase();
    if (res.ok) {
      setRemoteLeads(res.leads);
    }
    setLoadingLeads(false);
  };

  useEffect(() => {
    if (ownerOpen && ownerUnlocked && supabaseSession) {
      loadCloudLeads();
    }
  }, [ownerOpen, ownerUnlocked, supabaseSession]);

  useEffect(() => {
    if (ownerOpen) {
      setPinInput('');
      setPinMsg('');
      setLockSeconds(getLockRemainingSeconds());
    }
  }, [ownerOpen]);

  // Live lockout countdown
  useEffect(() => {
    if (!ownerOpen || ownerUnlocked || lockSeconds <= 0) return undefined;
    const timer = window.setInterval(() => {
      const remaining = getLockRemainingSeconds();
      setLockSeconds(remaining);
      if (remaining <= 0) {
        setPinMsg('');
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [ownerOpen, ownerUnlocked, lockSeconds]);

  // Auto-lock Owner Panel after 10 minutes of inactivity
  useEffect(() => {
    if (!ownerOpen || !ownerUnlocked) return undefined;
    let idleTimer = window.setTimeout(() => {
      setOwnerUnlocked(false);
      setPinMsg('Session locked due to inactivity.');
    }, INACTIVITY_MS);

    const resetIdle = () => {
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        setOwnerUnlocked(false);
        setPinMsg('Session locked due to inactivity.');
      }, INACTIVITY_MS);
    };

    window.addEventListener('pointerdown', resetIdle);
    window.addEventListener('keydown', resetIdle);
    return () => {
      window.clearTimeout(idleTimer);
      window.removeEventListener('pointerdown', resetIdle);
      window.removeEventListener('keydown', resetIdle);
    };
  }, [ownerOpen, ownerUnlocked, setOwnerUnlocked]);

  useEffect(() => {
    setStPhone(settings.phone || DEFAULT_SETTINGS.phone);
    setStEmail(settings.email || DEFAULT_SETTINGS.email);
    setStAddress(settings.address || DEFAULT_SETTINGS.address);
  }, [settings]);

  if (!ownerOpen) return null;

  const supabaseEnabled = isSupabaseEnabled();
  const fixedPriceCount = products.filter(p => p.price > 0).length;
  const outOfStockCount = products.filter(p => !p.inStock).length;

  const handlePinSubmit = async e => {
    e.preventDefault();
    const activeLock = getLockRemainingSeconds();
    if (activeLock > 0) {
      setLockSeconds(activeLock);
      setPinMsg(`Too many wrong attempts. Try again in ${activeLock}s.`);
      return;
    }

    setCheckingPin(true);
    try {
      const valid = await verifyPasscode(pinInput, settings.pinHash);
      if (valid) {
        clearLockState();
        setLockSeconds(0);
        setOwnerUnlocked(true);
        setPinInput('');
        setPinMsg('');
      } else {
        const { attemptsLeft, lockedSeconds } = recordFailedAttempt();
        setPinInput('');
        if (lockedSeconds > 0) {
          setLockSeconds(lockedSeconds);
          setPinMsg(`Too many wrong attempts. Panel locked for ${lockedSeconds}s.`);
        } else {
          setPinMsg(`Wrong passcode. ${attemptsLeft} attempt${attemptsLeft === 1 ? '' : 's'} left.`);
        }
      }
    } finally {
      setCheckingPin(false);
    }
  };

  const handleLockPanel = () => {
    setOwnerUnlocked(false);
    setPinInput('');
    setPinMsg('Panel locked.');
  };

  const resetProductForm = () => {
    setFormState(EMPTY_FORM);
    setFileInputKey(k => k + 1);
  };

  const handleEditProduct = item => {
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
      inStock: item.inStock !== false
    });
    setActiveTab('add');
  };

  const handleToggleStock = item => {
    const updated = { ...item, inStock: !item.inStock };
    updateProducts(prev => prev.map(p => (p.id === item.id ? updated : p)));
    if (supabaseSession) {
      upsertProductSupabase(updated);
    }
  };

  const handleDeleteProduct = id => {
    updateProducts(prev => prev.filter(p => p.id !== id));
    if (supabaseSession) {
      deleteProductSupabase(id);
    }
    showToast('Product deleted');
  };

  const handleImageFileChange = async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (supabaseSession) {
      showToast('Uploading photo to cloud...');
      const uploaded = await uploadProductImageSupabase(file);
      if (uploaded.ok && uploaded.url) {
        setFormState(prev => ({ ...prev, customImg: uploaded.url }));
        showToast('Photo uploaded — click Save Product');
        return;
      }
    }
    const reader = new FileReader();
    reader.onload = () => {
      setFormState(prev => ({ ...prev, customImg: String(reader.result || '') }));
      showToast('Photo ready — click Save Product');
    };
    reader.readAsDataURL(file);
  };

  const handleProductSubmit = e => {
    e.preventDefault();
    const editId = formState.id;
    const existing = editId ? getItem(editId) : null;
    const parsedPrice = Number(formState.price) || 0;
    const parsedFromPrice = Number(formState.fromPrice) || 0;
    const productData = {
      id: editId || `p-${Date.now()}`,
      name: formState.name.trim(),
      category: formState.category.trim(),
      section: formState.section,
      price: parsedPrice,
      fromPrice: parsedFromPrice,
      desc: formState.desc.trim(),
      moq: formState.moq.trim(),
      imgIdx: Number(formState.imgIdx) || 0,
      customImg: formState.customImg || '',
      inStock: Boolean(formState.inStock)
    };

    if (existing) {
      if (Array.isArray(existing.variants) && existing.variants.length > 0) {
        if (parsedPrice === 0 && parsedFromPrice === 0) {
          productData.variants = undefined;
          productData.variantLabel = undefined;
        } else if (parsedPrice > 0 && parsedPrice !== existing.price) {
          const matchIdx = existing.variants.findIndex(v => v.price === existing.price);
          const targetIdx = matchIdx >= 0 ? matchIdx : 0;
          productData.variants = existing.variants.map((v, idx) =>
            idx === targetIdx ? { ...v, price: parsedPrice } : v
          );
          productData.variantLabel = existing.variantLabel;
        } else {
          productData.variants = existing.variants;
          productData.variantLabel = existing.variantLabel;
        }
      } else {
        productData.variants = existing.variants;
        productData.variantLabel = existing.variantLabel;
      }
      updateProducts(prev => prev.map(p => (p.id === editId ? productData : p)));
      showToast('Product updated');
    } else {
      updateProducts(prev => [productData, ...prev]);
      showToast('New product added');
    }

    if (supabaseSession) {
      upsertProductSupabase(productData);
    }

    resetProductForm();
    setActiveTab('products');
  };

  const handleSettingsSubmit = async e => {
    e.preventDefault();
    const cleanPhone = cleanPhoneDigits(stPhone) || DEFAULT_SETTINGS.phone;
    const cleanEmail = stEmail.trim() || DEFAULT_SETTINGS.email;
    const cleanAddress = stAddress.trim() || DEFAULT_SETTINGS.address;
    const newPass = stPin.trim();

    if (newPass && newPass.length < 6) {
      showToast('New passcode must be at least 6 characters');
      return;
    }

    const nextPinHash = newPass ? await hashPasscode(newPass) : settings.pinHash;
    const nextSettings = {
      ...settings,
      phone: cleanPhone,
      email: cleanEmail,
      address: cleanAddress,
      pinHash: nextPinHash
    };
    delete nextSettings.pin;

    updateSettings(nextSettings);
    setStPin('');
    if (supabaseSession) {
      saveSettingsSupabase(nextSettings);
    }
    showToast(newPass ? 'Settings & new passcode saved' : 'Store settings saved');
  };

  const handleExportProductsCSV = () => {
    exportProductsCSV(products);
    showToast('Products exported for Excel');
  };

  const handleExportLeadsCSV = () => {
    exportLeadsCSV(supabaseSession ? remoteLeads : leads);
    showToast('Orders & leads exported for Excel');
  };

  const handleExportJSON = () => {
    const safeSettings = { ...settings };
    delete safeSettings.pin;
    delete safeSettings.pinHash;
    exportCatalogueJSON({ settings: safeSettings, products });
  };

  const handleImportJSON = e => {
    const inputEl = e.target;
    const file = inputEl.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = parseCatalogueJSON(String(reader.result || ''));
        const hasProducts = Array.isArray(data?.products) && data.products.length > 0;
        const hasSettings = Boolean(
          data?.settings && typeof data.settings === 'object' && !Array.isArray(data.settings)
        );
        if (!hasProducts && !hasSettings) {
          showToast('Invalid JSON file');
          return;
        }
        if (hasProducts) {
          updateProducts(data.products);
        }
        if (hasSettings) {
          updateSettings(prev => ({ ...prev, ...data.settings }));
        }
        showToast('Catalogue imported');
      } catch {
        showToast('Invalid JSON file');
      } finally {
        inputEl.value = '';
      }
    };
    reader.onerror = () => {
      inputEl.value = '';
      showToast('Invalid JSON file');
    };
    try {
      reader.readAsText(file);
    } catch {
      inputEl.value = '';
      showToast('Invalid JSON file');
    }
  };

  const handleSupabaseSignIn = async e => {
    e.preventDefault();
    setAuthStatus('');
    const res = await signInOwnerSupabase(authEmail.trim(), authPassword);
    if (!res.ok) {
      setAuthStatus(res.error || 'Sign-in failed');
      return;
    }
    setSupabaseSession(res.session);
    setAuthPassword('');
    setAuthStatus('Signed in to Supabase');
  };

  const handleSupabaseSignOut = async () => {
    await signOutOwnerSupabase();
    setSupabaseSession(null);
    setAuthStatus('');
  };

  return (
    <>
      <div className="backdrop" onClick={closeOwner} />
      <div
        className="modal"
        id="ownerModal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ownerHeading"
      >
        <div className="owner-card owner-modal" onClick={e => e.stopPropagation()}>
          <div className="owner-head">
            <div>
              <h2 id="ownerHeading">Dhairya Enterprises — Owner Panel</h2>
              <p className="catalog-sub">
                Manage catalogue, prices, WhatsApp orders &amp; Excel exports
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {ownerUnlocked && (
                <button
                  type="button"
                  className="mini-btn"
                  onClick={handleLockPanel}
                >
                  Lock
                </button>
              )}
              <button
                type="button"
                className="close-btn"
                id="closeOwner"
                aria-label="Close"
                onClick={closeOwner}
              >
                &times;
              </button>
            </div>
          </div>

          {!ownerUnlocked ? (
            <div className="owner-login" id="ownerLogin">
              <form id="ownerPinForm" className="pin-gate-form" onSubmit={handlePinSubmit}>
                <label htmlFor="ownerPinInput">
                  <strong>Enter Owner Passcode</strong>
                </label>
                <p className="catalog-sub">
                  Protected by SHA-256 verification &middot; 5-attempt lockout &middot; auto-locks after 10 min idle
                </p>
                <div className="pin-gate-row">
                  <input
                    type="password"
                    id="ownerPinInput"
                    placeholder={lockSeconds > 0 ? `Locked (${lockSeconds}s)` : 'Enter passcode'}
                    value={pinInput}
                    onChange={e => setPinInput(e.target.value)}
                    disabled={lockSeconds > 0 || checkingPin}
                    required
                    autoComplete="current-password"
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="btn btn-pink"
                    disabled={lockSeconds > 0 || checkingPin}
                  >
                    {lockSeconds > 0 ? `${lockSeconds}s` : 'Unlock'}
                  </button>
                </div>
                <p className="status-msg" id="ownerPinMsg" role="status">
                  {lockSeconds > 0
                    ? `Too many wrong attempts. Try again in ${lockSeconds}s.`
                    : pinMsg}
                </p>
              </form>
            </div>
          ) : (
            <div className="owner-body" id="ownerBody">
              <div className="owner-stats" id="ownerStats">
                <div className="stat-box">
                  <strong>
                    <CountUp to={products.length} trigger="load" duration={0.8} />
                  </strong>
                  <span>Total Products</span>
                </div>
                <div className="stat-box">
                  <strong>
                    <CountUp to={fixedPriceCount} trigger="load" duration={0.8} />
                  </strong>
                  <span>Fixed Price Items</span>
                </div>
                <div className="stat-box">
                  <strong>
                    <CountUp to={outOfStockCount} trigger="load" duration={0.8} />
                  </strong>
                  <span>Out of Stock</span>
                </div>
                <div className="stat-box">
                  <strong>
                    <CountUp to={supabaseSession ? remoteLeads.length : leads.length} trigger="load" duration={0.8} />
                  </strong>
                  <span>Orders / Leads</span>
                </div>
              </div>

              {supabaseEnabled && (
                <div
                  style={{
                    background: 'var(--surface-alt)',
                    padding: '10px 14px',
                    borderRadius: '4px',
                    marginBottom: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '10px'
                  }}
                >
                  {supabaseSession ? (
                    <>
                      <span style={{ fontSize: '12.5px', fontWeight: 700 }}>
                        Supabase Sync Active: {supabaseSession.user?.email || 'Owner'}
                      </span>
                      <button
                        type="button"
                        className="mini-btn"
                        onClick={handleSupabaseSignOut}
                      >
                        Sign Out
                      </button>
                    </>
                  ) : (
                    <form
                      onSubmit={handleSupabaseSignIn}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        flexWrap: 'wrap',
                        width: '100%'
                      }}
                    >
                      <span style={{ fontSize: '12px', fontWeight: 700 }}>
                        Supabase Cloud Sync (optional):
                      </span>
                      <input
                        type="email"
                        placeholder="Owner email"
                        value={authEmail}
                        onChange={e => setAuthEmail(e.target.value)}
                        style={{
                          height: '32px',
                          padding: '0 8px',
                          border: '1px solid #d4d5d9',
                          borderRadius: '4px'
                        }}
                      />
                      <input
                        type="password"
                        placeholder="Password"
                        value={authPassword}
                        onChange={e => setAuthPassword(e.target.value)}
                        style={{
                          height: '32px',
                          padding: '0 8px',
                          border: '1px solid #d4d5d9',
                          borderRadius: '4px'
                        }}
                      />
                      <button type="submit" className="mini-btn">
                        Sign In
                      </button>
                      {authStatus && (
                        <span style={{ fontSize: '12px', color: 'var(--pink-dark)' }}>
                          {authStatus}
                        </span>
                      )}
                    </form>
                  )}
                </div>
              )}

              <div className="owner-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'products'}
                  className={`owner-tab${activeTab === 'products' ? ' active' : ''}`}
                  onClick={() => setActiveTab('products')}
                >
                  Products
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'add'}
                  className={`owner-tab${activeTab === 'add' ? ' active' : ''}`}
                  onClick={() => setActiveTab('add')}
                >
                  + Add Product
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'leads'}
                  className={`owner-tab${activeTab === 'leads' ? ' active' : ''}`}
                  onClick={() => setActiveTab('leads')}
                >
                  Orders &amp; Leads
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'settings'}
                  className={`owner-tab${activeTab === 'settings' ? ' active' : ''}`}
                  onClick={() => setActiveTab('settings')}
                >
                  Settings &amp; Excel
                </button>
              </div>

              {activeTab === 'products' && (
                <div className="owner-pane" id="pane-products">
                  <div className="owner-table-wrap">
                    <table className="owner-table">
                      <thead>
                        <tr>
                          <th>Product</th>
                          <th>Section</th>
                          <th>Price</th>
                          <th>Status</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody id="ownerProductRows">
                        {products.length === 0 ? (
                          <tr>
                            <td colSpan={5} style={{ textAlign: 'center', padding: '28px 12px', color: 'var(--muted)' }}>
                              No products added yet. Open <strong>+ Add Product</strong> to add your first item.
                            </td>
                          </tr>
                        ) : (
                          products.map(item => {
                          const meta = SECTION_LABELS[item.section] || SECTION_LABELS.furnishing;
                          const priceLabel = item.price
                            ? `₹${item.price}`
                            : item.fromPrice
                              ? `From ₹${item.fromPrice}`
                              : 'Enquiry';

                          return (
                            <tr key={item.id}>
                              <td>
                                <div className="owner-prod-cell">
                                  <img src={getImgSrc(item)} alt="" />
                                  <div>
                                    <strong>{item.name}</strong>
                                    <br />
                                    <small style={{ color: 'var(--muted)' }}>{item.category}</small>
                                  </div>
                                </div>
                              </td>
                              <td>
                                <span className={`store-tag ${meta.tagClass}`}>{meta.label}</span>
                              </td>
                              <td>
                                <strong>{priceLabel}</strong>
                              </td>
                              <td>
                                {item.inStock ? (
                                  'In Stock'
                                ) : (
                                  <span style={{ color: '#b4234a', fontWeight: 700 }}>Out</span>
                                )}
                              </td>
                              <td>
                                <div className="owner-row-actions">
                                  <button
                                    type="button"
                                    className="mini-btn"
                                    onClick={() => handleEditProduct(item)}
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    className="mini-btn"
                                    onClick={() => handleToggleStock(item)}
                                  >
                                    {item.inStock ? 'Hide' : 'Show'}
                                  </button>
                                  <button
                                    type="button"
                                    className="mini-btn mini-btn-del"
                                    onClick={() => handleDeleteProduct(item.id)}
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
                </div>
              )}

              {activeTab === 'add' && (
                <div className="owner-pane" id="pane-add">
                  <form id="productForm" className="owner-form" onSubmit={handleProductSubmit}>
                    <div className="form-row">
                      <label>
                        Product name *
                        <input
                          type="text"
                          id="pfName"
                          required
                          placeholder="e.g. Velvet Sofa Cover"
                          value={formState.name}
                          onChange={e => setFormState(p => ({ ...p, name: e.target.value }))}
                        />
                      </label>
                      <label>
                        Category *
                        <input
                          type="text"
                          id="pfCategory"
                          required
                          placeholder="e.g. Home, Furniture, Events, Uniforms"
                          value={formState.category}
                          onChange={e => setFormState(p => ({ ...p, category: e.target.value }))}
                        />
                      </label>
                    </div>

                    <div className="form-row">
                      <label>
                        Section *
                        <select
                          id="pfSection"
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
                          id="pfPrice"
                          min="0"
                          value={formState.price}
                          onChange={e => setFormState(p => ({ ...p, price: e.target.value }))}
                        />
                      </label>
                      <label>
                        Starting From (₹, optional)
                        <input
                          type="number"
                          id="pfFrom"
                          min="0"
                          value={formState.fromPrice}
                          onChange={e => setFormState(p => ({ ...p, fromPrice: e.target.value }))}
                        />
                      </label>
                    </div>

                    <label>
                      Description
                      <textarea
                        id="pfDesc"
                        rows={2}
                        value={formState.desc}
                        onChange={e => setFormState(p => ({ ...p, desc: e.target.value }))}
                      />
                    </label>

                    <label>
                      Wholesale / MOQ note
                      <input
                        type="text"
                        id="pfMoq"
                        value={formState.moq}
                        onChange={e => setFormState(p => ({ ...p, moq: e.target.value }))}
                      />
                    </label>

                    <div className="form-row">
                      <label>
                        Choose existing image
                        <select
                          id="pfImgIdx"
                          value={formState.imgIdx}
                          onChange={e => setFormState(p => ({ ...p, imgIdx: e.target.value }))}
                        >
                          {IMG.map((_, i) => (
                            <option key={i} value={String(i)}>
                              Gallery Image #{i + 1}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label>
                        Or upload new photo
                        <input
                          key={fileInputKey}
                          type="file"
                          id="pfImgFile"
                          accept="image/*"
                          onChange={handleImageFileChange}
                        />
                      </label>
                    </div>

                    <label className="filter-toggle" style={{ flexDirection: 'row' }}>
                      <input
                        type="checkbox"
                        id="pfInStock"
                        checked={formState.inStock}
                        onChange={e => setFormState(p => ({ ...p, inStock: e.target.checked }))}
                      />
                      <span>In stock</span>
                    </label>

                    <div className="owner-form-actions">
                      <button type="submit" className="btn btn-pink" id="pfSubmit">
                        {formState.id ? 'Update Product' : 'Save Product'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-dark"
                        id="pfCancel"
                        onClick={resetProductForm}
                      >
                        Clear
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {activeTab === 'leads' && (
                <div className="owner-pane" id="pane-leads">
                  <div className="pane-head-row">
                    <span className="catalog-sub">
                      {supabaseSession
                        ? 'Live cloud orders & enquiries from all customers'
                        : 'Orders & enquiries placed from this browser (Sign in to Supabase for all customers)'}
                    </span>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {supabaseSession ? (
                        <button
                          type="button"
                          className="btn btn-outline-dark"
                          onClick={loadCloudLeads}
                          disabled={loadingLeads}
                        >
                          {loadingLeads ? 'Refreshing...' : 'Refresh'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-outline-dark"
                          id="clearLeads"
                          onClick={clearLeads}
                        >
                          Clear Log
                        </button>
                      )}
                    </div>
                  </div>
                  <div id="ownerLeadsList" className="leads-list">
                    {(supabaseSession ? remoteLeads : leads).length === 0 ? (
                      <div className="drawer-empty">
                        {supabaseSession
                          ? 'No cloud orders or enquiries yet.'
                          : 'No orders or enquiries logged in this browser yet.'}
                      </div>
                    ) : (
                      (supabaseSession ? remoteLeads : leads).map(lead => (
                        <div className="lead-card" key={lead.id}>
                          <div className="lead-card-head">
                            <strong>{lead.type}</strong>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                              <span>{lead.time}</span>
                              {lead.remote && (
                                <select
                                  aria-label="Order status"
                                  value={lead.status || 'New'}
                                  onChange={async e => {
                                    const nextStatus = e.target.value;
                                    const res = await updateLeadStatusSupabase(lead.id, nextStatus);
                                    if (res.ok) {
                                      setRemoteLeads(prev =>
                                        prev.map(l => (l.id === lead.id ? { ...l, status: nextStatus } : l))
                                      );
                                      showToast(`Marked as ${nextStatus}`);
                                    }
                                  }}
                                  style={{ padding: '2px 6px', fontSize: '11.5px', borderRadius: '4px' }}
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
                      ))
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'settings' && (
                <div className="owner-pane" id="pane-settings">
                  <form id="settingsForm" className="owner-form" onSubmit={handleSettingsSubmit}>
                    <div className="form-row">
                      <label>
                        Primary WhatsApp Number (with 91)
                        <input
                          type="text"
                          id="stPhone"
                          required
                          value={stPhone}
                          onChange={e => setStPhone(e.target.value)}
                        />
                      </label>
                      <label>
                        Store Email
                        <input
                          type="email"
                          id="stEmail"
                          required
                          value={stEmail}
                          onChange={e => setStEmail(e.target.value)}
                        />
                      </label>
                    </div>

                    <label>
                      Store Address
                      <input
                        type="text"
                        id="stAddress"
                        required
                        value={stAddress}
                        onChange={e => setStAddress(e.target.value)}
                      />
                    </label>

                    <label>
                      Change Owner Passcode (min 6 characters, leave blank to keep current)
                      <input
                        type="password"
                        id="stPin"
                        minLength={6}
                        maxLength={32}
                        placeholder="Enter new passcode"
                        autoComplete="new-password"
                        value={stPin}
                        onChange={e => setStPin(e.target.value)}
                      />
                    </label>

                    <div className="owner-form-actions">
                      <button type="submit" className="btn btn-pink">
                        Save Settings
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-dark"
                        id="exportProductsCsv"
                        onClick={handleExportProductsCSV}
                      >
                        Export Products (Excel CSV)
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-dark"
                        id="exportLeadsCsv"
                        onClick={handleExportLeadsCSV}
                      >
                        Export Orders &amp; Leads (Excel CSV)
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-dark"
                        id="exportData"
                        onClick={handleExportJSON}
                      >
                        Export JSON
                      </button>
                      <label className="btn btn-outline-dark" style={{ cursor: 'pointer', flexDirection: 'row' }}>
                        Import JSON
                        <input
                          type="file"
                          id="importData"
                          accept="application/json"
                          hidden
                          onChange={handleImportJSON}
                        />
                      </label>
                      <button
                        type="button"
                        className="btn btn-danger"
                        id="resetCatalog"
                        onClick={resetDefaults}
                      >
                        Reset Default
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
