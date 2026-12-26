import { useStore } from '../context/StoreContext.jsx';
import { openWhatsApp } from '../utils/export.js';
import ProductCard from './ProductCard.jsx';

export default function ProductGrid() {
  const {
    products,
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
            <select
              id="sortSelect"
              aria-label="Sort products"
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
            >
              <option value="featured">Sort by: Recommended</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="enquiry">Enquiry Items First</option>
            </select>
          </div>
        </div>

        <div className="product-grid" id="list">
          {filteredProducts.length > 0 ? (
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
