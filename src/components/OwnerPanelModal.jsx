import { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext.jsx';
import { DEFAULT_SETTINGS, SECTION_LABELS } from '../data/catalog.js';
import { IMG } from '../data/images.js';
import {
  deleteProductSupabase,
  isSupabaseEnabled,
  saveSettingsSupabase,
  signInOwnerSupabase,
  signOutOwnerSupabase,
  upsertProductSupabase
} from '../services/supabase.js';
import {
  cleanPhoneDigits,
  exportCatalogueJSON,
  exportLeadsCSV,
  exportProductsCSV,
  parseCatalogueJSON
} from '../utils/export.js';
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
  const [stPin, setStPin] = useState(settings.pin || DEFAULT_SETTINGS.pin);

  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authStatus, setAuthStatus] = useState('');

  useEffect(() => {
    if (ownerOpen) {
      setPinInput('');
      setPinMsg('');
    }
  }, [ownerOpen]);

  useEffect(() => {
    setStPhone(settings.phone || DEFAULT_SETTINGS.phone);
    setStEmail(settings.email || DEFAULT_SETTINGS.email);
    setStAddress(settings.address || DEFAULT_SETTINGS.address);
    setStPin(settings.pin || DEFAULT_SETTINGS.pin);
  }, [settings]);

  if (!ownerOpen) return null;

  const supabaseEnabled = isSupabaseEnabled();
  const fixedPriceCount = products.filter(p => p.price > 0).length;
  const outOfStockCount = products.filter(p => !p.inStock).length;

  const handlePinSubmit = e => {
    e.preventDefault();
    if (pinInput === (settings.pin || DEFAULT_SETTINGS.pin)) {
      setOwnerUnlocked(true);
      setPinMsg('');
    } else {
      setPinMsg('Wrong PIN. Try again.');
    }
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

  const handleImageFileChange = e => {
    const file = e.target.files?.[0];
    if (!file) return;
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

  const handleSettingsSubmit = e => {
    e.preventDefault();
    const cleanPhone = cleanPhoneDigits(stPhone) || DEFAULT_SETTINGS.phone;
    const cleanEmail = stEmail.trim() || DEFAULT_SETTINGS.email;
    const cleanAddress = stAddress.trim() || DEFAULT_SETTINGS.address;
    const cleanPin = stPin.trim();

    const nextSettings = {
      ...settings,
      phone: cleanPhone,
      email: cleanEmail,
      address: cleanAddress,
      pin: cleanPin.length >= 4 ? cleanPin : settings.pin
    };

    updateSettings(nextSettings);
    if (supabaseSession) {
      saveSettingsSupabase(nextSettings);
    }
    showToast('Store settings saved');
  };

  const handleExportProductsCSV = () => {
    exportProductsCSV(products);
    showToast('Products exported for Excel');
  };

  const handleExportLeadsCSV = () => {
    exportLeadsCSV(leads);
    showToast('Orders & leads exported for Excel');
  };

  const handleExportJSON = () => {
    exportCatalogueJSON({ settings, products });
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

          {!ownerUnlocked ? (
            <div className="owner-login" id="ownerLogin">
              <form id="ownerPinForm" className="pin-gate-form" onSubmit={handlePinSubmit}>
                <label htmlFor="ownerPinInput">
                  <strong>Enter Owner PIN</strong>
                </label>
                <p className="catalog-sub">
                  Default PIN: <code>1234</code>
                </p>
                <div className="pin-gate-row">
                  <input
                    type="password"
                    id="ownerPinInput"
                    placeholder="Enter PIN"
                    value={pinInput}
                    onChange={e => setPinInput(e.target.value)}
                    required
                    autoComplete="off"
                    autoFocus
                  />
                  <button type="submit" className="btn btn-pink">
                    Unlock
                  </button>
                </div>
                <p className="status-msg" id="ownerPinMsg" role="status">
                  {pinMsg}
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
                    <CountUp to={leads.length} trigger="load" duration={0.8} />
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
                        {products.map(item => {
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
                        })}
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
                      Orders &amp; enquiries placed from this browser
                    </span>
                    <button
                      type="button"
                      className="btn btn-outline-dark"
                      id="clearLeads"
                      onClick={clearLeads}
                    >
                      Clear Log
                    </button>
                  </div>
                  <div id="ownerLeadsList" className="leads-list">
                    {leads.length === 0 ? (
                      <div className="drawer-empty">
                        No orders or enquiries logged in this browser yet.
                      </div>
                    ) : (
                      leads.map(lead => (
                        <div className="lead-card" key={lead.id}>
                          <div className="lead-card-head">
                            <strong>{lead.type}</strong>
                            <span>{lead.time}</span>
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
                      Change Owner PIN
                      <input
                        type="text"
                        id="stPin"
                        minLength={4}
                        maxLength={12}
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
