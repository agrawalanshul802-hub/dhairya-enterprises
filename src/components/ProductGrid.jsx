import { useEffect, useRef, useState } from 'react';
import { useStore } from '../context/StoreContext.jsx';
import { openWhatsApp } from '../utils/export.js';
import ProductCard from './ProductCard.jsx';

const SORT_OPTIONS = [
  { value: 'featured', label: 'Recommended' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'enquiry', label: 'Enquiry Items First' }
];

export default function ProductGrid() {
  const {
    products,
    productsLoading,
    activeSection,
    activeCat,
    onlyPriced,
    setOnlyPriced,
    sortBy,
    setSortBy,
    searchQuery,
    filteredProducts,
    resetFilters,
    settings,
    logLead,
    t
  } = useStore();

  const trimmedQuery = searchQuery.trim();
  const [sortOpen, setSortOpen] = useState(false);
  const sortRef = useRef(null);

  useEffect(() => {
    if (!sortOpen) return undefined;
    const onOutside = e => {
      if (sortRef.current && !sortRef.current.contains(e.target)) setSortOpen(false);
    };
    const onKey = e => {
      if (e.key === 'Escape') setSortOpen(false);
    };
    document.addEventListener('pointerdown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [sortOpen]);

  const activeSortLabel = SORT_OPTIONS.find(o => o.value === sortBy)?.label || 'Recommended';
  const title = activeCat === 'All' ? 'Product Catalogue' : activeCat;
  const metaText = `${filteredProducts.length} item${filteredProducts.length === 1 ? '' : 's'} shown${
    trimmedQuery ? ` for "${trimmedQuery}"` : ''
  }`;

  const handleEnquireCategory = () => {
    const scopeMap = {
      all: 'Full Catalogue',
      furnishing: 'Home & Decor',
      events: 'Mandap & Uniforms',
      tech: 'Mobile & Tech (Krishna Enterprises)'
    };
    const isSpecificCat = activeCat && activeCat !== 'All';
    const focusLine = trimmedQuery
      ? `*Looking for:* ${trimmedQuery}`
      : isSpecificCat
        ? `*Category:* ${activeCat}`
        : `*Section:* ${scopeMap[activeSection] || 'Home & Decor, Uniforms & Events'}`;

    const msg = [
      `Hello ${settings.brandName},`,
      `I am browsing your website and interested in:`,
      focusLine,
      isSpecificCat && trimmedQuery ? `*Category:* ${activeCat}` : '',
      ``,
      `Please share available photos, designs, and best wholesale/retail prices.`,
      `Store: ${window.location.origin}/`
    ]
      .filter(Boolean)
      .join('\n');

    logLead('Category Enquiry', msg);
    const isTech = ['Mobiles', 'Accessories', 'Computers', 'Services'].includes(activeCat);
    openWhatsApp(isTech ? settings.techPhone : settings.phone, msg);
  };

  return (
    <section className="section catalog-section" id="catalog">
      <div className="container">
        <div className="catalog-head">
          <div>
            <h2 className="section-heading" id="catalogTitle">
              {title}
            </h2>
            <p className="catalog-sub" id="catalogMeta">
              {metaText}
            </p>
          </div>

          <div className="catalog-controls">
            <label className="filter-toggle">
              <input
                type="checkbox"
                id="pricedOnly"
                checked={onlyPriced}
                onChange={e => setOnlyPriced(e.target.checked)}
              />
              <span>{t('readyOnly')}</span>
            </label>
            <div className="sort-dd" ref={sortRef}>
              <button
                type="button"
                id="sortSelect"
                className={`sort-dd-trigger${sortOpen ? ' open' : ''}`}
                aria-label="Sort products"
                aria-haspopup="listbox"
                aria-expanded={sortOpen}
                onClick={() => setSortOpen(v => !v)}
              >
                <span className="sort-dd-prefix">Sort by:</span>
                <strong>{activeSortLabel}</strong>
                <svg className="sort-dd-chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>

              {sortOpen && (
                <ul className="sort-dd-menu" role="listbox" aria-label="Sort options">
                  {SORT_OPTIONS.map(opt => {
                    const selected = opt.value === sortBy;
                    return (
                      <li key={opt.value} role="option" aria-selected={selected}>
                        <button
                          type="button"
                          className={`sort-dd-opt${selected ? ' selected' : ''}`}
                          onClick={() => {
                            setSortBy(opt.value);
                            setSortOpen(false);
                          }}
                        >
                          <span>{opt.label}</span>
                          {selected && (
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M20 6L9 17l-5-5" />
                            </svg>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>

        <div
          className="product-grid"
          id="list"
          aria-busy={productsLoading && products.length === 0 ? 'true' : undefined}
          aria-label={productsLoading && products.length === 0 ? 'Loading products' : undefined}
        >
          {productsLoading && products.length === 0 ? (
            Array.from({ length: 8 }, (_, idx) => (
              <div
                className="skeleton-card"
                key={`skel-${idx}`}
                aria-busy="true"
                aria-label="Loading product"
              >
                <div className="skeleton-media skeleton-block" />
                <div className="skeleton-body">
                  <div className="skeleton-line skeleton-line-sm skeleton-block" />
                  <div className="skeleton-line skeleton-line-lg skeleton-block" />
                  <div className="skeleton-line skeleton-line-md skeleton-block" />
                  <div className="skeleton-line skeleton-line-price skeleton-block" />
                  <div className="skeleton-btn skeleton-block" />
                </div>
              </div>
            ))
          ) : filteredProducts.length > 0 ? (
            filteredProducts.map(item => <ProductCard key={item.id} item={item} />)
          ) : products.length === 0 ? (
            <div className="empty-state">
              <p>
                {activeCat === 'All'
                  ? 'Fresh catalogue items are being updated. Message us on WhatsApp for latest photos, wholesale & retail prices.'
                  : `Browse ${activeCat} directly on WhatsApp — share your requirement for photos and best counter rates.`}
              </p>
              <button
                type="button"
                className="btn btn-pink"
                onClick={handleEnquireCategory}
              >
                {t('enquireWa')}
              </button>
            </div>
          ) : (
            <div className="empty-state">
              <p>No product matched your search or filter.</p>
              <button
                type="button"
                className="btn btn-outline-dark"
                id="resetFilters"
                onClick={resetFilters}
              >
                Reset filters
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
