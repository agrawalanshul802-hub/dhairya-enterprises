import { useStore } from '../context/StoreContext.jsx';
import ProductCard from './ProductCard.jsx';

export default function ProductGrid() {
  const {
    activeCat,
    onlyPriced,
    setOnlyPriced,
    sortBy,
    setSortBy,
    searchQuery,
    filteredProducts,
    resetFilters,
    t
  } = useStore();

  const trimmedQuery = searchQuery.trim();
  const title = activeCat === 'All' ? 'Product Catalogue' : activeCat;
  const metaText = `${filteredProducts.length} item${filteredProducts.length === 1 ? '' : 's'} shown${
    trimmedQuery ? ` for "${trimmedQuery}"` : ''
  }`;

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
