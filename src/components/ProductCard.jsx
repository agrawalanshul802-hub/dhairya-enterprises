import { useStore } from '../context/StoreContext.jsx';
import { SECTION_LABELS } from '../data/catalog.js';
import GlareHover from './reactbits/GlareHover.jsx';

export default function ProductCard({ item }) {
  const { wishlist, toggleWishlist, openQuickView, addToCart, enquireItem, getImgSrc, t } = useStore();
  const isSaved = wishlist.includes(item.id);
  const meta = SECTION_LABELS[item.section] || SECTION_LABELS.furnishing;

  let priceNode;
  if (item.price) {
    priceNode = <span className="price">₹{item.price}</span>;
  } else if (item.fromPrice) {
    priceNode = <span className="price-from">From ₹{item.fromPrice}</span>;
  } else {
    priceNode = <span className="price-enquiry">{t('priceOnEnquiry')}</span>;
  }

  let actionBtn;
  if (!item.inStock) {
    actionBtn = (
      <button type="button" className="btn btn-outline-dark" onClick={() => enquireItem(item.id)}>
        ASK AVAILABILITY
      </button>
    );
  } else if (item.price) {
    actionBtn = (
      <button type="button" className="btn btn-pink" onClick={() => addToCart(item.id)}>
        {t('addToCart')}
      </button>
    );
  } else {
    actionBtn = (
      <button type="button" className="btn btn-outline-dark" onClick={() => enquireItem(item.id)}>
        {t('enquireWa')}
      </button>
    );
  }

  return (
    <article className="product-card">
      <div className="product-media">
        {!item.inStock && <span className="stock-badge">Out of stock</span>}
        <button
          type="button"
          className="product-media-btn"
          aria-label={`View ${item.name}`}
          onClick={() => openQuickView(item.id)}
        >
          <GlareHover
            width="100%"
            height="100%"
            glareColor="#ffffff"
            glareOpacity={0.1}
            borderRadius="6px"
            background="transparent"
          >
            <img src={getImgSrc(item)} alt={item.name} loading="lazy" />
          </GlareHover>
        </button>
        <button
          type="button"
          className={`wish-btn${isSaved ? ' saved' : ''}`}
          aria-label={isSaved ? 'Remove from wishlist' : 'Add to wishlist'}
          onClick={() => toggleWishlist(item.id)}
        >
          {isSaved ? (
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 20.5s-7.5-4.6-9.5-9.2A5.3 5.3 0 0 1 12 6.8a5.3 5.3 0 0 1 9.5 4.5c-2 4.6-9.5 9.2-9.5 9.2z" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M12 20.5s-7.5-4.6-9.5-9.2A5.3 5.3 0 0 1 12 6.8a5.3 5.3 0 0 1 9.5 4.5c-2 4.6-9.5 9.2-9.5 9.2z" />
            </svg>
          )}
        </button>
      </div>
      <div className="product-body">
        <span className="product-brand">{meta.label}</span>
        <h3 className="product-title">
          <button
            type="button"
            className="product-title-btn"
            onClick={() => openQuickView(item.id)}
          >
            {item.name}
          </button>
        </h3>
        <span className="product-cat-line">{item.category}</span>
        <div className="price-row">{priceNode}</div>
        <div className="card-action">{actionBtn}</div>
      </div>
    </article>
  );
}
